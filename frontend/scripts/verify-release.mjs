// With no arguments, check every generated app HTML page. For a deployed URL,
// check ordinary (unbusted) deep links, so a stale CDN response fails the check.
import fs from 'node:fs/promises';
import path from 'node:path';

const marker = /<meta\s+name=["']gyansutra-release["']\s+content=["']([^"']+)["']\s*\/?\s*>/i;
const [base, expected, ...flags] = process.argv.slice(2);
const web = base && new URL(base.endsWith('/') ? base : `${base}/`);
const dist = path.resolve('dist');
const validate = (value) => {
  if (!/^[\w.-]{1,128}$/.test(value || '')) throw new Error('Missing or invalid release version');
  return value;
};
const matches = (html, wanted, label) => {
  const found = html.match(marker)?.[1];
  if (found !== wanted) throw new Error(`${label}: expected ${wanted}, got ${found || 'no marker'}`);
};

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => {
    const filename = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(filename) : filename;
  }))).flat();
}

if (!web) {
  const { version } = JSON.parse(await fs.readFile(path.join(dist, 'version.json'), 'utf8'));
  validate(version);
  let count = 0;
  for (const filename of (await walk(dist)).filter((name) => name.endsWith('.html'))) {
    const html = await fs.readFile(filename, 'utf8');
    // Public standalone notices are not application routes.
    if (!html.includes('id="root"')) continue;
    matches(html, version, path.relative(dist, filename));
    count++;
  }
  if (count < 100) throw new Error(`Only ${count} app HTML files were built`);
  console.log(`Verified release ${version} across all ${count} built app URLs.`);
} else {
  const wanted = validate(expected);
  const requireNoStore = flags.includes('--require-no-store');
  const allPublished = flags.includes('--sitemap');
  const allowSpa404 = flags.includes('--github-pages');
  const fetchPage = async (route, isSpa = false) => {
    const response = await fetch(new URL(route, web), { signal: AbortSignal.timeout(15_000) });
    if (!response.ok && !(allowSpa404 && isSpa && response.status === 404)) {
      throw new Error(`${route}: unexpected HTTP ${response.status}`);
    }
    if (requireNoStore && !response.headers.get('cache-control')?.toLowerCase().includes('no-store')) {
      throw new Error(`${route}: missing Cache-Control: no-store`);
    }
    return response.text();
  };
  const deployed = JSON.parse(await fetchPage('version.json'));
  if (deployed.version !== wanted) throw new Error(`Deployment version is ${deployed.version}, expected ${wanted}`);
  const routes = new Map([
    ['', false], ['bhagavad-gita', false], ['ramayana', true], ['vishnu-purana', false],
    ['vishnu-purana/1/1', false], ['topics/karma-yoga', true],
    ['chapters/chapter_2?verse=47', true], ['chapters/chapter_13?verse=2', true],
    ['verses/bhagavad-gita_6_26', true], ['search?q=focus&filter=gita', true], ['faq', true],
  ]);
  if (allPublished) {
    const sitemap = await fetchPage('sitemap.xml');
    for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const loc = new URL(match[1]);
      routes.set(loc.pathname.replace(/^\//, ''), false);
    }
  }
  const tasks = [...routes];
  for (let i = 0; i < tasks.length; i += 8) {
    await Promise.all(tasks.slice(i, i + 8).map(async ([route, isSpa]) => {
      matches(await fetchPage(route, isSpa), wanted, route || '/');
    }));
  }
  console.log(`Verified live release ${wanted} across ${tasks.length} URLs at ${web.href}.`);
}
