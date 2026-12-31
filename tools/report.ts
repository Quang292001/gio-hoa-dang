import { parse } from '../src/core.ts';
import { LEVELS } from '../src/levels.ts';
import { analyse, randomWinRate } from '../src/solver.ts';
console.log('| # | Level | Fewest moves | Shortest solutions | Positions | Dead ends | Sinking moves | Random bot wins |\n|---|---|---|---|---|---|---|---|');
LEVELS.forEach((d, i) => { const l = parse(d.rows), a = analyse(l), p = (n: number) => (n * 100).toFixed(1) + '%'; console.log(`| ${i + 1} | ${d.en} | ${a.par} | ${a.optimalPaths} | ${a.states} | ${p(a.deadRatio)} | ${p(a.sinkRatio)} | ${p(randomWinRate(l, a.par * 3))} |`); });
