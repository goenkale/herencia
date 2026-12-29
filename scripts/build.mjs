import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const parts = { FONTS: 'font.css', ENGINE: 'engine.js', UI: 'ui.js' };
let html = read('src/page.html');

for (const [label, file] of Object.entries(parts)) {
  const marker = '/*' + label + '*/';
  assert.equal(html.split(marker).length, 2, 'Se esperaba un marcador ' + marker);
  html = html.replace(marker, () => read('src/' + file));
}

if (process.argv.includes('--check')) {
  assert.ok(html === read('index.html'), 'Actualiza index.html con npm run build.');
} else {
  writeFileSync(new URL('../index.html', import.meta.url), html);
}
