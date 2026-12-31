// Tìm ứng viên cho từng nấc độ khó. Kết quả được chọn tay rồi chép vào src/levels.ts.
import { parse, problem } from '../src/core.ts';
import { analyse, randomWinRate, rng } from '../src/solver.ts';
const specs = [
  // tên, w, h, đèn, đá, sen, xoáy, par min..max
  ['2 da', 5, 5, 1, 4, 0, 0, 3, 3], ['3 da', 5, 6, 1, 6, 0, 0, 5, 5],
  ['4 hai den', 5, 5, 2, 3, 0, 0, 3, 4], ['5 hai den', 5, 6, 2, 5, 0, 0, 5, 5], ['6 hai den', 6, 6, 2, 6, 0, 0, 7, 7],
  ['7 sen', 5, 6, 1, 4, 2, 0, 5, 5], ['8 sen', 6, 6, 2, 4, 2, 0, 6, 7], ['9 sen', 6, 7, 2, 5, 3, 0, 8, 9],
  ['10 xoay', 5, 6, 1, 4, 0, 2, 4, 5], ['11 xoay', 6, 6, 2, 4, 0, 2, 6, 7], ['12 xoay', 6, 7, 2, 5, 1, 3, 8, 9],
  ['13 ba den', 6, 6, 3, 4, 0, 0, 6, 7], ['14 ba den', 6, 7, 3, 5, 2, 1, 9, 10], ['15 ba den', 6, 7, 3, 6, 2, 2, 12, 14],
] as const;
const r = rng(Number(process.argv[2] ?? 1));
for (const [name, w, h, n, rock, lotus, whirl, lo, hi] of specs) {
  const found: { s: number; rows: string[]; t: string }[] = [];
  const end = Date.now() + 5000;
  while (Date.now() < end) {
    const cells = Array(w * h).fill('.');
    const put = (c: string) => { let p; do p = Math.floor(r() * cells.length); while (cells[p] !== '.'); cells[p] = c; };
    for (let i = 0; i < n; i++) { put('abc'[i]); put('ABC'[i]); }
    for (let i = 0; i < rock; i++) put('#');
    for (let i = 0; i < lotus; i++) put('o');
    for (let i = 0; i < whirl; i++) put('x');
    const rows = Array.from({ length: h }, (_, y) => cells.slice(y * w, y * w + w).join(''));
    const l = parse(rows);
    if (problem(l)) continue;
    const a = analyse(l);
    if (!a.solvable || a.par < lo || a.par > hi) continue;
    // Mọi vật cản đặc biệt phải có tác dụng: bỏ nó đi thì lời giải phải đổi.
    let useful = true;
    for (let i = 0; i < cells.length && useful; i++) if ('#ox'.includes(cells[i])) {
      const c = cells.slice(); c[i] = '.';
      const b = analyse({ ...l, cells: c });
      if (cells[i] === 'x' ? b.par === a.par && b.solution.join() === a.solution.join() && a.sinkRatio === 0 : b.par === a.par && b.optimalPaths === a.optimalPaths) useful = false;
    }
    if (!useful) continue;
    const s = -a.optimalPaths * 2 - a.deadRatio * 3 + Math.min(a.states, 80) / 40;
    found.push({ s, rows, t: `par ${a.par} ways ${a.optimalPaths} states ${a.states} dead ${a.deadRatio.toFixed(2)} sink ${a.sinkRatio.toFixed(2)} bot ${randomWinRate(l, a.par * 3, 500).toFixed(2)} ${a.solution.join('')}` });
  }
  found.sort((x, y) => y.s - x.s);
  console.log(`== ${name} (${found.length})`);
  for (const f of found.slice(0, 2)) console.log(JSON.stringify(f.rows), f.t);
}
