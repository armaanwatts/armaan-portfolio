import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'public');
const content = JSON.parse(await readFile(resolve(root, 'web/default.json'), 'utf8'));
const sections = (content.sections || []).filter(section => section.visible && section.modes.includes(content.mode));
const published = { profile: content.profile, mode: content.mode, sections };
for (const section of sections) {
  if (section.id !== 'contact') published[section.id] = (content[section.id] || []).filter(item => item.visible !== false);
}
const safeJson = JSON.stringify(published).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const page = await readFile(resolve(root, 'web/index.html'), 'utf8');
if (!page.includes('__INITIAL_DATA__')) throw new Error('Portfolio HTML is missing its initial data placeholder');

await rm(output, { recursive: true, force: true });
await mkdir(resolve(output, 'assets'), { recursive: true });
await writeFile(resolve(output, 'index.html'), page.replace('__INITIAL_DATA__', safeJson));
for (const file of ['style.css', 'app.js']) await cp(resolve(root, 'web', file), resolve(output, file));
for (const file of await readdir(resolve(root, 'assets'))) {
  if (extname(file)) await cp(resolve(root, 'assets', file), resolve(output, 'assets', file));
}
console.log(`Built static Vercel site at ${output}`);
