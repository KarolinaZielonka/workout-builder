#!/usr/bin/env node
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SOURCE = path.join(import.meta.dirname, '..', 'assets', 'stretches');
const OUTPUT = path.join(import.meta.dirname, '..', 'src', 'data', 'stretch-art.json');

const art = {};
for (const file of (await readdir(SOURCE)).sort()) {
  const match = /^(.+)-(female|male)\.svg$/.exec(file);
  if (!match) continue;
  const [, id, figure] = match;
  const xml = await readFile(path.join(SOURCE, file), 'utf8');
  art[id] = { ...art[id], [figure]: xml.replace(/\s*\n\s*/g, '').trim() };
}

for (const [id, figures] of Object.entries(art)) {
  if (!figures.female || !figures.male) throw new Error(`${id} needs a female and a male drawing`);
}

await writeFile(OUTPUT, JSON.stringify(art, null, 2) + '\n');
console.log(`Wrote ${Object.keys(art).length} stretches to ${path.relative(process.cwd(), OUTPUT)}`);
