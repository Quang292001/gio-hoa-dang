// Luật chơi thuần: không đụng tới DOM, nên test và solver dùng chung với game.
export type Dir = 'U' | 'D' | 'L' | 'R';
export const DIRS: Dir[] = ['U', 'D', 'L', 'R'];

export interface Level { w: number; h: number; cells: string[] }
/** Vị trí từng đèn theo thứ tự màu a, b, c. SUNK = đã chìm. */
export type State = number[];
export const SUNK = -1;

/*  Ký hiệu một ô:
 *  .  nước      #  đá        o  lá sen (đèn phải dừng)   x  xoáy nước (đèn chìm)
 *  a b c  đèn   A B C  bến cùng màu
 */
export function parse(rows: string[]): Level {
  const w = rows[0].length;
  if (rows.some((r) => r.length !== w)) throw new Error('Các hàng phải dài bằng nhau');
  return { w, h: rows.length, cells: rows.join('').split('') };
}
export const toRows = (l: Level) =>
  Array.from({ length: l.h }, (_, y) => l.cells.slice(y * l.w, (y + 1) * l.w).join(''));

const COLORS = ['a', 'b', 'c'];
export function start(l: Level): State {
  return COLORS.filter((c) => l.cells.includes(c)).map((c) => l.cells.indexOf(c));
}
export const colorsOf = (l: Level) => COLORS.filter((c) => l.cells.includes(c));

/** Trả về lỗi đầu tiên của màn, hoặc null nếu màn hợp lệ. */
export function problem(l: Level): 'noLantern' | 'pairs' | null {
  let any = false;
  for (const c of COLORS) {
    const n = l.cells.filter((x) => x === c).length;
    const m = l.cells.filter((x) => x === c.toUpperCase()).length;
    if (n > 1 || m > 1 || n !== m) return 'pairs';
    if (n) any = true;
  }
  return any ? null : 'noLantern';
}

export interface Slide { from: number; to: number; sunkAt: number | null }
export interface MoveResult { state: State; slides: Slide[]; changed: boolean }

export function move(l: Level, s: State, d: Dir): MoveResult {
  const colors = colorsOf(l);
  const next = s.slice();
  const slides: Slide[] = s.map((p) => ({ from: p, to: p, sunkAt: null }));
  const dx = d === 'L' ? -1 : d === 'R' ? 1 : 0;
  const dy = d === 'U' ? -1 : d === 'D' ? 1 : 0;
  // Đèn đứng trước theo hướng gió đi trước, đèn sau dồn lại phía sau.
  const lead = (p: number) => (p % l.w) * dx + Math.floor(p / l.w) * dy;
  const order = s.map((_, i) => i).filter((i) => s[i] !== SUNK).sort((i, j) => lead(s[j]) - lead(s[i]));
  for (const i of order) {
    const dock = colors[i].toUpperCase();
    let p = s[i];
    if (l.cells[p] === dock) continue; // đã cập bến thì đứng yên
    for (;;) {
      const x = (p % l.w) + dx, y = Math.floor(p / l.w) + dy;
      if (x < 0 || y < 0 || x >= l.w || y >= l.h) break;
      const q = y * l.w + x;
      if (l.cells[q] === '#' || next.some((o, j) => j !== i && o === q)) break;
      p = q;
      if (l.cells[p] === 'x') { slides[i].sunkAt = p; break; }
      if (l.cells[p] === 'o' || l.cells[p] === dock) break;
    }
    slides[i].to = p;
    next[i] = slides[i].sunkAt === null ? p : SUNK;
  }
  return { state: next, slides, changed: next.some((p, i) => p !== s[i]) };
}

export const lost = (s: State) => s.includes(SUNK);
export const won = (l: Level, s: State) => {
  const colors = colorsOf(l);
  return s.every((p, i) => p !== SUNK && l.cells[p] === colors[i].toUpperCase());
};
