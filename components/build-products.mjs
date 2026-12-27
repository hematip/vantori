import { readFileSync, writeFileSync } from 'node:fs';
import { products } from './products-data.mjs';
import { shotPanel } from './drink-guide.mjs';

// Refresh only the shot panels so page-specific content and the shared footer survive.
const shots = products.filter(product => product.family === 'shots');
for (const page of ['index.html', 'drinks/index.html']) {
  const file = new URL('../src/' + page, import.meta.url);
  const html = readFileSync(file, 'utf8');
  const start = '<!-- shots -->';
  const end = '<!-- /shots -->';
  const before = html.indexOf(start);
  const after = html.indexOf(end);
  if (before < 0 || after <= before) throw new Error('Missing shot markers in ' + page);
  const panels = shots.map(product => shotPanel(product, page === 'drinks/index.html').trimEnd());
  writeFileSync(file, [html.slice(0, before + start.length), ...panels, html.slice(after)].join('\n'));
}
