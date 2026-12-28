import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const root = new URL('../dist/', import.meta.url).pathname;
const excluded = new Set(['sw.js', 'precache-manifest.json', '_headers', 'robots.txt']);

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(absolute));
    else if (entry.isFile()) files.push(absolute);
  }
  return files;
}

const files = (await filesUnder(root))
  .map((path) => relative(root, path).split(sep).join('/'))
  .filter((path) => !excluded.has(path))
  .sort();

// Keep one canonical URL per generated HTML file. The service worker maps
// direct /index.html navigations back to these directory URLs, avoiding a
// second copy of every page in Cache Storage.
const urls = [];
for (const path of files) {
  if (path === 'index.html') urls.push('/');
  else if (path.endsWith('/index.html')) urls.push(`/${path.slice(0, -'index.html'.length)}`);
  else urls.push(`/${path}`);
}
const uniqueUrls = [...new Set(urls)].sort();
const hash = createHash('sha256');
for (const path of files) {
  hash.update(path);
  hash.update(await readFile(join(root, path)));
}
hash.update(await readFile(new URL('../public/sw.js', import.meta.url)));
const manifest = {
  version: hash.digest('hex').slice(0, 16),
  generatedAt: new Date().toISOString(),
  files: uniqueUrls,
};
await writeFile(join(root, 'precache-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
const serviceWorkerPath = join(root, 'sw.js');
const serviceWorker = await readFile(serviceWorkerPath, 'utf8');
await writeFile(serviceWorkerPath, serviceWorker.replaceAll('__PRECACHE_VERSION__', manifest.version));
console.log(`Precached ${uniqueUrls.length} files (${files.length} build assets), version ${manifest.version}.`);
