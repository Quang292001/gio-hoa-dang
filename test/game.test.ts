import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lost, move, parse, problem, start, won, type State } from '../src/core.ts';
import { analyse, randomWinRate } from '../src/solver.ts';
import { LEVELS } from '../src/levels.ts';

test('đèn trôi tới khi gặp đá hoặc mép', () => {
  const l = parse(['a..#A']);
  assert.deepEqual(move(l, start(l), 'R').state, [2]);
  assert.equal(move(l, start(l), 'L').changed, false);
});
test('đèn dồn sau đèn đi trước', () => {
  const l = parse(['ab...', 'AB...']);
  assert.deepEqual(move(l, start(l), 'R').state, [3, 4]);
});
test('bến giữ đèn cùng màu, cho đèn khác màu đi qua', () => {
  const l = parse(['a.A.B', '....b']);
  assert.deepEqual(move(l, [0, 9], 'R').state, [2, 9]);
  const m = parse(['aB.A', 'b...']);
  assert.equal(move(m, start(m), 'R').state[0], 3);
});
test('đèn đã cập bến không nhúc nhích và chặn đèn khác', () => {
  const l = parse(['bA.B', 'a...']);
  assert.deepEqual(move(l, [1, 0], 'R').state, [1, 0]);
});
test('lá sen dừng đèn một lượt', () => {
  const l = parse(['a.o.A']);
  const one = move(l, start(l), 'R').state;
  assert.deepEqual(one, [2]);
  assert.ok(won(l, move(l, one, 'R').state));
});
test('xoáy nước làm chìm đèn, đèn sau vẫn đi tiếp', () => {
  const l = parse(['a.x.A']);
  const r = move(l, start(l), 'R');
  assert.ok(lost(r.state));
  assert.equal(r.slides[0].sunkAt, 2);
});
test('solver: biết màn không giải được và thế cụt', () => {
  assert.equal(analyse(parse(['a#A'])).solvable, false);
  assert.equal(problem(parse(['a..'])), 'pairs');
  assert.equal(problem(parse(['...'])), 'noLantern');
});
test('mọi màn: hợp lệ, lời giải thắng thật, không có lời giải ngắn hơn', () => {
  assert.equal(new Set(LEVELS.map((l) => l.id)).size, LEVELS.length);
  for (const d of LEVELS) {
    const l = parse(d.rows), a = analyse(l);
    assert.equal(problem(l), null, d.id);
    assert.ok(a.solvable, d.id);
    let s: State = start(l);
    for (const m of a.solution) s = move(l, s, m).state;
    assert.ok(won(l, s), d.id);
    assert.equal(a.solution.length, a.par);
    // Kiểm chéo bằng tìm kiếm theo tầng độc lập với solver.
    let layer = [start(l)], n = 0; const seen = new Set([String(start(l))]);
    while (!layer.some((x) => won(l, x))) { n++; layer = layer.flatMap((x) => (['U', 'D', 'L', 'R'] as const).map((k) => move(l, x, k).state)).filter((x) => !lost(x) && !seen.has(String(x)) && seen.add(String(x))); }
    assert.equal(n, a.par, d.id);
  }
});
test('bot cho cùng kết quả với cùng seed', () => {
  const l = parse(LEVELS[3].rows);
  assert.equal(randomWinRate(l, 9, 200), randomWinRate(l, 9, 200));
});
