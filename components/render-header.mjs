import {readFileSync, writeFileSync} from 'node:fs';
import {header} from './header.mjs';

// All static pages receive their navigation from the same component.
for (const [page, path] of [['home','../src/index.html'], ['world','../src/world/index.html'], ['products','../src/drinks/index.html']]) {
  const file = new URL(path, import.meta.url);
  const source = readFileSync(file, 'utf8');
  const pattern = /<header class="site-header"[^>]*data-site-header>[\s\S]*?<\/header>/;
  if (!pattern.test(source)) throw new Error(`Shared header not found in ${path}`);
  const result = source.replace(pattern, header(page));
  if (result !== source) writeFileSync(file, result);
}
