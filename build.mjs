import { readFileSync, writeFileSync } from 'node:fs';
import { renderPage } from './assets/render.js';

const data = JSON.parse(readFileSync(new URL('./data/tools.json', import.meta.url), 'utf8'));
const html = renderPage(data);
writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('index.html', html.length, 'bytes,', data.tools.length, 'tools');
