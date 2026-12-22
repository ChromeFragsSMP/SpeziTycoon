// Hängt an alle Skripte und Stile eine Kennung aus ihrem Inhalt (?v=...).
// So laden Browser nach einem Update nie neue und alte Dateien gemischt aus dem Zwischenspeicher.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const page = new URL('index.html', root);

export function stamped(html) {
  const scripts = readdirSync(new URL('js/', root)).filter((f) => f.endsWith('.js')).sort().map((f) => 'js/' + f);
  const hash = createHash('sha256');
  for (const f of ['css/style.css', ...scripts]) hash.update(readFileSync(new URL(f, root)));
  const v = '?v=' + hash.digest('hex').slice(0, 10);
  const imports = Object.fromEntries(scripts.map((f) => ['./' + f, `./${f}${v}`]));
  return html
    .replace(/href="css\/style\.css[^"]*"/, `href="css/style.css${v}"`)
    .replace(/<script type="importmap">.*?<\/script>/s, `<script type="importmap">${JSON.stringify({ imports })}</script>`)
    .replace(/src="js\/main\.js[^"]*"/, `src="js/main.js${v}"`);
}

export const readPage = () => readFileSync(page, 'utf8');
if (process.argv[1] === new URL(import.meta.url).pathname) writeFileSync(page, stamped(readPage()));
