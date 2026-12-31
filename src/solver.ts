import { DIRS, lost, move, start, won, type Dir, type Level, type State } from './core.ts';

export interface Analysis {
  solvable: boolean;
  par: number;            // số lượt ít nhất
  solution: Dir[];
  optimalPaths: number;   // số cách giải khác nhau đạt par
  states: number;         // số thế cờ tới được (không tính đèn chìm)
  deadRatio: number;      // phần thế cờ không còn đường thắng
  sinkRatio: number;      // phần nước đi có tác dụng làm chìm đèn
}
const key = (s: State) => s.join(',');

/** Duyệt toàn bộ đồ thị thế cờ, rồi đi ngược từ thế thắng để tìm thế cụt. */
export function analyse(l: Level, from: State = start(l), cap = 60000): Analysis {
  const id = new Map<string, number>([[key(from), 0]]);
  const states = [from], depth = [0], ways = [1], back: number[][] = [[]];
  const via: ([number, Dir] | null)[] = [null];
  const goals: number[] = [];
  let moves = 0, sinks = 0;
  for (let i = 0; i < states.length && states.length < cap; i++) {
    if (won(l, states[i])) { goals.push(i); continue; }
    for (const d of DIRS) {
      const r = move(l, states[i], d);
      if (!r.changed) continue;
      moves++;
      if (lost(r.state)) { sinks++; continue; }
      const k = key(r.state);
      let j = id.get(k);
      if (j === undefined) {
        j = states.length;
        id.set(k, j); states.push(r.state); depth.push(depth[i] + 1); ways.push(0); back.push([]); via.push([i, d]);
      }
      if (depth[j] === depth[i] + 1) ways[j] += ways[i];
      back[j].push(i);
    }
  }
  const alive = new Set(goals), stack = [...goals];
  while (stack.length) for (const p of back[stack.pop()!]) if (!alive.has(p)) { alive.add(p); stack.push(p); }
  const solution: Dir[] = [];
  for (let v = goals.length ? via[goals[0]] : null; v; v = via[v[0]]) solution.unshift(v[1]);
  return {
    solvable: goals.length > 0, par: goals.length ? depth[goals[0]] : 0, solution,
    optimalPaths: goals.filter((g) => depth[g] === depth[goals[0]]).reduce((n, g) => n + ways[g], 0),
    states: states.length, deadRatio: 1 - alive.size / states.length, sinkRatio: moves ? sinks / moves : 0,
  };
}

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Tỉ lệ thắng của bot vuốt ngẫu nhiên trong `budget` lượt. Đây là số của bot, không phải của người chơi. */
export function randomWinRate(l: Level, budget: number, runs = 2000, seed = 7): number {
  const r = rng(seed);
  let wins = 0;
  for (let n = 0; n < runs; n++) {
    let s = start(l);
    for (let t = 0; t < budget; t++) {
      const opts = DIRS.map((d) => move(l, s, d)).filter((m) => m.changed);
      if (!opts.length) break;
      s = opts[Math.floor(r() * opts.length)].state;
      if (lost(s)) break;
      if (won(l, s)) { wins++; break; }
    }
  }
  return wins / runs;
}
