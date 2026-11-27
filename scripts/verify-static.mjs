import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const dist = resolve('dist');
const required = [
  'index.html',
  'portfolio-content.md',
  ...['f7', 'sunac', 'debang', 'baidu', 'breathing'].map(name => `projects/${name}/index.html`),
  'shared/breathing.js',
  'projects/breathing/assets/figma-original-initial.png'
];
const missing = required.filter(file => !existsSync(join(dist, file)));
const sourceFiles = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (['.html', '.css', '.js'].includes(extname(path))) sourceFiles.push(path);
  }
}
walk(dist);

const localPaths = new Set();
for (const file of sourceFiles) {
  const body = readFileSync(file, 'utf8');
  for (const match of body.matchAll(/(?:src|href|data-zoom)=["'](\/(?:projects|assets|shared|portfolio-content\.md)[^"'?#]*)["']/g)) {
    localPaths.add(match[1]);
  }
  for (const match of body.matchAll(/url\(["']?(\/(?:projects|assets|shared)[^)'"?#]*)/g)) {
    localPaths.add(match[1]);
  }
  for (const match of body.matchAll(/["'`](\/(?:projects|assets|shared)\/[^"'`\s?#]+)["'`]/g)) {
    localPaths.add(match[1]);
  }
}
for (const url of localPaths) {
  const file = url.endsWith('/') ? `${url}index.html` : url;
  if (!existsSync(join(dist, decodeURIComponent(file.slice(1))))) missing.push(file);
}
if (missing.length) {
  console.error('Missing published files:\n' + [...new Set(missing)].map(path => `- ${path}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Static check passed: 5 projects, ${sourceFiles.length} source documents, ${localPaths.size} local references.`);
}
