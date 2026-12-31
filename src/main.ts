import { colorsOf, lost, move, parse, problem, start, toRows, won, SUNK, type Dir, type Level, type State } from './core.ts';
import { analyse, randomWinRate } from './solver.ts';
import { LEVELS } from './levels.ts';
import { T, type Lang } from './i18n.ts';
import { board, defs, lantern, tile, xy } from './art.ts';

const $ = <E extends Element = HTMLElement>(s: string) => document.querySelector<E>(s)!;
const store = {
  get<V>(k: string, d: V): V { try { return JSON.parse(localStorage.getItem('ghd:' + k) ?? '') ?? d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem('ghd:' + k, JSON.stringify(v)); } catch { /* vẫn chơi được, chỉ không lưu */ } },
};
interface Play { level: string; at: number; result: 'win' | 'quit'; moves: number; secs: number; undos: number; restarts: number; hints: number; sinks: number }
let lang = store.get<Lang>('lang', 'vi');
let best = store.get<Record<string, number>>('best', {});
let log = store.get<Play[]>('log', []);
let slots = store.get<(string[] | null)[]>('slots', [null, null, null]);
let cur = store.get('cur', 'l01');
let view = 'play';
const t = (k: string, v: Record<string, string | number> = {}) => T[k][lang === 'vi' ? 0 : 1].replace(/\{(\w)\}/g, (_, x) => String(v[x]));
const pct = (n: number) => (n > 0 && n < 0.01 ? '<1' : Math.round(n * 100)) + '%';

// ---------- Danh sách màn ----------
let draftRows: string[] | null = null;
const rowsOf = (id: string) => id === 'draft' ? draftRows : id[0] === 'm' ? slots[+id[1]] : LEVELS.find((l) => l.id === id)?.rows ?? null;
const ids = () => [...LEVELS.map((l) => l.id), ...slots.map((_, i) => 'm' + i)];
const nameOf = (id: string) => {
  const d = LEVELS.find((l) => l.id === id);
  return d ? d[lang] : t('mine') + (id[0] === 'm' ? ' ' + (+id[1] + 1) : '');
};

// ---------- Chơi ----------
let lv: Level, st: State, hist: State[], par = 0, t0 = 0, undos = 0, restarts = 0, hints = 0, sinks = 0, busy = false, done = false, session = 0;
const note = (s: string, tone = '') => { $('#note').textContent = s; $('#note').dataset.tone = tone; };

function record(result: Play['result']) {
  if (!t0 || cur === 'draft') return;
  log.push({ level: cur, at: Date.now(), result, moves: hist.length, secs: Math.round((Date.now() - t0) / 1000), undos, restarts, hints, sinks });
  log = log.slice(-500);
  store.set('log', log);
  t0 = 0;
}
function open(id: string) {
  const rows = rowsOf(id);
  if (!rows) { cur = id; show('edit'); $<HTMLSelectElement>('#slot').value = id[1]; return; }
  if (lv && !done) record('quit');
  cur = id;
  if (id !== 'draft') store.set('cur', id);
  lv = parse(rows); st = start(lv); hist = []; par = analyse(lv).par;
  t0 = undos = restarts = hints = sinks = 0; busy = done = false; session++;
  const svg = $<SVGSVGElement>('#board');
  svg.setAttribute('viewBox', `0 0 ${lv.w * 100} ${lv.h * 100}`);
  svg.innerHTML = board(lv, true);
  drawPlay();
  const d = LEVELS.find((l) => l.id === id);
  note(d ? (lang === 'vi' ? d.teachVi : d.teachEn) : '');
}
function drawPlay() {
  $('#name').textContent = nameOf(cur);
  $('#count').textContent = String(hist.length);
  $('#par').textContent = String(par);
  $('#levels').innerHTML = ids().map((id, i) => {
    const b = best[id], rows = rowsOf(id), stars = b === undefined ? '' : b === 0 ? '★★★' : b <= 2 ? '★★' : '★';
    return `<button id="go-${id}" data-id="${id}" ${id === cur ? 'aria-current="true"' : ''} class="${rows ? '' : 'none'}" aria-label="${nameOf(id)}${rows ? '' : ', ' + t('empty')}"><b>${id[0] === 'm' ? '+' + (+id[1] + 1) : i + 1}</b><i>${stars}</i></button>`;
  }).join('');
  ($('#undo') as HTMLButtonElement).disabled = !hist.length;
  $('#next').hidden = !done;
}
function place(ms: number[]) {
  document.querySelectorAll<SVGGElement>('#board .lan').forEach((g, i) => {
    const p = st[i];
    g.style.transitionDuration = ms[i] + 'ms';
    g.classList.toggle('sunk', p === SUNK);
    g.classList.toggle('home', p !== SUNK && lv.cells[p] === g.dataset.c!.toUpperCase());
    if (p !== SUNK) { const [x, y] = xy(lv, p); g.style.transform = `translate(${x}px,${y}px)`; }
  });
}
const still = matchMedia('(prefers-reduced-motion:reduce)');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function blow(d: Dir) {
  if (busy || done || lost(st)) return;
  const r = move(lv, st, d), mine = session;
  if (!r.changed) return;
  if (!t0) t0 = Date.now();
  hist.push(st); busy = true; note('');
  const ms = r.slides.map((s) => {
    const [ax, ay] = xy(lv, s.from), [bx, by] = xy(lv, s.to);
    return still.matches ? 0 : 90 + Math.hypot(ax - bx, ay - by) * 0.75;
  });
  st = r.slides.map((s) => s.to);        // trôi tới nơi trước, rồi mới chìm
  place(ms); drawPlay();
  await wait(Math.max(...ms));
  if (mine !== session) return;
  st = r.state; busy = false;
  place(ms.map(() => (still.matches ? 0 : 260)));
  if (lost(st)) { sinks++; note(t('sunk'), 'bad'); }
  else if (won(lv, st)) {
    done = true; record('win');
    const over = hist.length - par;
    if (cur !== 'draft') { best[cur] = Math.min(best[cur] ?? Infinity, over); store.set('best', best); }
    note(t('win') + '. ' + (over === 0 ? t('winPerfect') : t('winMore', { n: par })), 'good');
    drawPlay();
  }
}
function undo() { if (busy || !hist.length || done) return; st = hist.pop()!; undos++; place(st.map(() => 160)); note(''); drawPlay(); }
function again() {
  if (busy) return;
  if (done) { open(cur); return; }
  if (hist.length) restarts++;
  st = start(lv); hist = []; place(st.map(() => 160)); note(''); drawPlay();
}
function hint() {
  if (busy || done) return;
  if (lost(st)) { note(t('sunk'), 'bad'); return; }
  hints++;
  const a = analyse(lv, st);
  note(a.solvable ? t('blow', { d: t(a.solution[0]) }) : t('dead'), a.solvable ? '' : 'bad');
}
function next() { const all = ids(), i = all.indexOf(cur); open(cur === 'draft' ? 'l01' : all[(i + 1) % all.length]); $('#board').focus(); }

// ---------- Tạo màn ----------
let ed: Level = parse(store.get('draft', LEVELS[4].rows)), brush = '#', edHist: Level[] = [];
const BRUSH: [string, string][] = [['.', 'water'], ['#', 'rock'], ['o', 'lotus'], ['x', 'whirl'], ['a', 'lan'], ['A', 'dock'], ['b', 'lan'], ['B', 'dock'], ['c', 'lan'], ['C', 'dock']];
function setEd(l: Level) { edHist.push(ed); ed = l; drawEdit(); }
function drawEdit() {
  store.set('draft', toRows(ed));
  $('#brushes').innerHTML = BRUSH.map(([c, k]) => `<button id="b-${c === '.' ? 'w' : c === '#' ? 'r' : c}" data-b="${c}" aria-pressed="${c === brush}"><svg viewBox="-50 -50 100 100" aria-hidden="true"><rect x="-50" y="-50" width="100" height="100" fill="#125460"/>${'abc'.includes(c) ? lantern(c) : tile(c)}</svg>${t(k)}</button>`).join('');
  const s = $<SVGSVGElement>('#edBoard');
  s.setAttribute('viewBox', `0 0 ${ed.w * 100} ${ed.h * 100}`);
  s.innerHTML = board(ed, true) + ed.cells.map((c, p) => { const [x, y] = xy(ed, p); return `<rect class="hit" data-p="${p}" x="${x - 49}" y="${y - 49}" width="98" height="98" rx="8" tabindex="0" role="button" aria-label="${p % ed.w + 1},${Math.floor(p / ed.w) + 1}"/>`; }).join('');
  $<HTMLSelectElement>('#cols').value = String(ed.w); $<HTMLSelectElement>('#rows').value = String(ed.h);
  $<HTMLInputElement>('#code').value = toRows(ed).join('/');
  ($('#edUndo') as HTMLButtonElement).disabled = !edHist.length;
  const bad = problem(ed), a = bad ? null : analyse(ed);
  const ok = !!a?.solvable;
  ($('#test') as HTMLButtonElement).disabled = ($('#save') as HTMLButtonElement).disabled = !ok;
  $('#verdict').innerHTML = !ok ? `<p>${t(bad ?? 'unsolvable')}</p>` : `<dl>${([['mPar', a!.par], ['mWays', a!.optimalPaths], ['mStates', a!.states], ['mDead', pct(a!.deadRatio)], ['mBot', pct(randomWinRate(ed, a!.par * 3, 400))]] as const).map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
function paint(p: number) {
  const cells = ed.cells.slice();
  if (/[abc]/i.test(brush)) cells.forEach((c, i) => { if (c === brush) cells[i] = '.'; });  // mỗi đèn, mỗi bến chỉ có một
  cells[p] = cells[p] === brush ? '.' : brush;
  setEd({ ...ed, cells });
}
function resize(w: number, h: number) {
  setEd({ w, h, cells: Array.from({ length: w * h }, (_, i) => { const x = i % w, y = Math.floor(i / w); return x < ed.w && y < ed.h ? ed.cells[y * ed.w + x] : '.'; }) });
}
const say = (s: string) => { $('#edNote').textContent = s; };
async function copy(s: string, out: (m: string) => void) { try { await navigator.clipboard.writeText(s); out(t('copied')); } catch { out(t('noCopy')); } }
function loadCode() {
  const rows = $<HTMLInputElement>('#code').value.trim().split('/');
  const fine = rows.length >= 3 && rows.length <= 7 && rows[0].length >= 3 && rows[0].length <= 7 && rows.every((r) => r.length === rows[0].length && /^[.#oxabcABC]+$/.test(r));
  if (fine) setEd(parse(rows));
  say(fine ? '' : t('bad'));
}

// ---------- Số liệu ----------
let metrics: { id: string; par: number; bot: number }[] | null = null;
function drawData() {
  metrics ??= LEVELS.map((l) => { const v = parse(l.rows), par = analyse(v).par; return { id: l.id, par, bot: randomWinRate(v, par * 3, 1000) }; });
  const max = Math.max(...metrics.map((m) => m.par));
  $('#curve').innerHTML = metrics.map((m) => `<li><span>${nameOf(m.id)}</span><div><b style="width:${m.par / max * 100}%">${m.par}</b></div><em>${pct(m.bot)}</em></li>`).join('');
  const rows = ids().map((id) => ({ id, p: log.filter((x) => x.level === id) })).filter((r) => r.p.length);
  $('#logEmpty').hidden = rows.length > 0; $('#logBox').hidden = !rows.length;
  const avg = (p: Play[], f: (x: Play) => number) => p.length ? (p.reduce((n, x) => n + f(x), 0) / p.length).toFixed(1) : '–';
  $('#log').innerHTML = `<thead><tr>${['cLevel', 'cTries', 'cWins', 'cMoves', 'cTime', 'cUndo', 'cHint'].map((k) => `<th>${t(k)}</th>`).join('')}</tr></thead><tbody>${rows.map(({ id, p }) => {
    const w = p.filter((x) => x.result === 'win');
    return `<tr><td>${nameOf(id)}</td><td>${p.length}</td><td>${w.length}</td><td>${avg(w, (x) => x.moves)}</td><td>${avg(w, (x) => x.secs)}</td><td>${avg(p, (x) => x.undos)}</td><td>${p.reduce((n, x) => n + x.hints, 0)}</td></tr>`;
  }).join('')}</tbody>`;
}

// ---------- Khung ----------
function show(v: string) {
  view = v;
  for (const s of ['play', 'edit', 'data']) { $('#v-' + s).hidden = s !== v; $('#t-' + s).setAttribute('aria-pressed', String(s === v)); }
  if (v === 'edit') drawEdit();
  if (v === 'data') drawData();
}
function words() {
  document.documentElement.lang = lang;
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t!); });
  document.querySelectorAll<HTMLElement>('[data-wind]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.wind!)));
  $('#lang').textContent = lang === 'vi' ? 'English' : 'Tiếng Việt';
  $('#preset').innerHTML = `<option value="">${t('blank')}</option>` + LEVELS.map((l, i) => `<option value="${l.id}">${i + 1}. ${l[lang]}</option>`).join('');
}
const on = (s: string, f: () => void) => $(s).addEventListener('click', f);
for (const v of ['play', 'edit', 'data']) on('#t-' + v, () => show(v));
on('#lang', () => { lang = lang === 'vi' ? 'en' : 'vi'; store.set('lang', lang); words(); drawPlay(); note(''); show(view); });
on('#undo', undo); on('#again', again); on('#hint', hint); on('#next', next);
document.querySelectorAll<HTMLElement>('[data-wind]').forEach((b) => b.addEventListener('click', () => blow(b.dataset.wind as Dir)));
$('#levels').addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-id]'); if (b) open(b.dataset.id!); });
const KEYS: Record<string, Dir> = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' };
addEventListener('keydown', (e) => {
  if (view !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
  const d = KEYS[e.key];
  if (d) { e.preventDefault(); blow(d); } else if (e.key === 'z') undo(); else if (e.key === 'r') again();
});
let sx = 0, sy = 0, down = false;
const bd = $('#board');
bd.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; sy = e.clientY; bd.setPointerCapture(e.pointerId); });
bd.addEventListener('pointermove', (e) => {
  if (!down) return;
  const x = e.clientX - sx, y = e.clientY - sy;
  if (Math.max(Math.abs(x), Math.abs(y)) < 24) return;
  down = false;
  blow(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'R' : 'L') : (y > 0 ? 'D' : 'U'));
});
bd.addEventListener('pointerup', () => { down = false; });
$('#brushes').addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-b]'); if (b) { brush = b.dataset.b!; drawEdit(); } });
const hit = (e: Event) => (e.target as Element).closest<SVGElement>('[data-p]');
$('#edBoard').addEventListener('click', (e) => { const h = hit(e); if (h) paint(+h.dataset.p!); });
$('#edBoard').addEventListener('keydown', (e) => { const h = hit(e); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const p = h.dataset.p!; paint(+p); $<SVGElement>(`#edBoard [data-p="${p}"]`).focus(); } });
$('#cols').addEventListener('change', (e) => resize(+(e.target as HTMLSelectElement).value, ed.h));
$('#rows').addEventListener('change', (e) => resize(ed.w, +(e.target as HTMLSelectElement).value));
$('#preset').addEventListener('change', (e) => { const r = rowsOf((e.target as HTMLSelectElement).value); setEd(r ? parse(r) : { ...ed, cells: ed.cells.map(() => '.') }); });
on('#edUndo', () => { if (edHist.length) { ed = edHist.pop()!; drawEdit(); } });
on('#test', () => { draftRows = toRows(ed); show('play'); open('draft'); });
on('#save', () => { const i = +$<HTMLSelectElement>('#slot').value; slots[i] = toRows(ed); delete best['m' + i]; store.set('slots', slots); store.set('best', best); drawPlay(); say(t('saved')); });
on('#copyCode', () => copy($<HTMLInputElement>('#code').value, say)); on('#loadCode', loadCode);
on('#csv', () => copy('level,at,result,moves,secs,undos,restarts,hints,sinks\n' + log.map((p) => [p.level, new Date(p.at).toISOString(), p.result, p.moves, p.secs, p.undos, p.restarts, p.hints, p.sinks].join(',')).join('\n'), (m) => { $('#logNote').textContent = m; }));
let armed = false;
on('#clear', () => { if (!armed) { armed = true; $('#clear').textContent = t('sure'); return; } armed = false; $('#clear').textContent = t('clear'); log = []; store.set('log', log); drawData(); });
$('#defs').innerHTML = defs;
words(); open(rowsOf(cur) && cur !== 'draft' ? cur : 'l01'); show('play');
