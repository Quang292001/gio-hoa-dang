import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/main.ts'], bundle: true, format: 'esm', target: 'es2022', write: false, charset: 'utf8' });
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', readFileSync('src/page.html', 'utf8').replace('/*APP*/', () => r.outputFiles[0].text.replaceAll('</script', '<\\/script')));
console.log('dist/index.html');
