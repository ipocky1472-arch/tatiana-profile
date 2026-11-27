import { readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const origin = process.argv[2];
if (!origin || !/^https:\/\//.test(origin)) {
  console.error('Usage: node scripts/verify-production.mjs https://example.vercel.app');
  process.exit(1);
}

const dist = resolve('dist');
const files = [];
const allFiles = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else {
      allFiles.push(path);
      if (['.html', '.css', '.js'].includes(extname(path))) files.push(path);
    }
  }
}
walk(dist);

const paths = new Set([
  '/',
  '/chatgpt/',
  '/portfolio-content.md',
  ...['f7', 'sunac', 'debang', 'baidu', 'breathing'].map(name => `/projects/${name}/`)
]);
for (const file of allFiles) paths.add('/' + relative(dist, file).replaceAll('\\', '/'));
for (const file of files) {
  const body = readFileSync(file, 'utf8');
  for (const match of body.matchAll(/(?:src|href|data-zoom)=["'](\/(?:projects|assets|shared|portfolio-content\.md)[^"'?#]*)["']/g)) paths.add(match[1]);
  for (const match of body.matchAll(/url\(["']?(\/(?:projects|assets|shared)[^)'"?#]*)/g)) paths.add(match[1]);
  for (const match of body.matchAll(/["'`](\/(?:projects|assets|shared)\/[^"'`\s?#]+)["'`]/g)) paths.add(match[1]);
}

const queue = [...paths];
const failures = [];
let checked = 0;
async function worker() {
  while (queue.length) {
    const path = queue.shift();
    let failure;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(new URL(path, origin), {
          method: 'HEAD',
          signal: AbortSignal.timeout(20000)
        });
        if (!response.ok) failure = `${response.status} ${path}`;
        else if (path === '/portfolio-content.md' && !response.headers.get('content-type')?.includes('text/markdown')) {
          failure = `Unexpected content type for ${path}: ${response.headers.get('content-type')}`;
        } else failure = undefined;
        if (!failure || response.status < 500) break;
      } catch (error) {
        failure = `${path}: ${error.cause?.code ?? error.message}`;
      }
    }
    if (failure) failures.push(failure);
    checked++;
  }
}
await Promise.all(Array.from({ length: 8 }, () => worker()));
if (failures.length) {
  console.error(`Production check failed (${failures.length}/${checked}):\n${failures.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Production check passed: ${checked} pages and asset URLs, including all 5 projects and portfolio-content.md.`);
}
