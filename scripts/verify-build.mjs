import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const base = '/technical-art-foundations';
const expected = [
  'index.html',
  'schedule/index.html',
  'topics/index.html',
  'assignments/index.html',
  'resources/index.html',
  'staff/index.html',
  'weeks/01/index.html',
  '404.html',
  'materials/week-01-intro-to-tech-art.pdf',
  'images/anthony-monteagudo.jpg',
];

for (const path of expected) await access(resolve(dist, path));

const htmlFiles = expected.filter((path) => path.endsWith('.html'));
for (const path of htmlFiles) {
  const html = await readFile(resolve(dist, path), 'utf8');
  if (!html.includes('<main id="main-content"')) throw new Error(`${path} is missing the main landmark`);

  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  const invalid = hrefs.filter(
    (href) => href.startsWith('/') && !href.startsWith(`${base}/`) && href !== `${base}`,
  );
  if (invalid.length) throw new Error(`${path} has unprefixed internal links: ${invalid.join(', ')}`);

  for (const href of new Set(hrefs.filter((value) => value.startsWith(base)))) {
    const target = href.slice(base.length).split(/[?#]/)[0] || '/';
    const relative = target === '/'
      ? 'index.html'
      : /\.[a-z0-9]+$/i.test(target)
        ? target.replace(/^\//, '')
        : `${target.replace(/^\/+|\/+$/g, '')}/index.html`;
    await access(resolve(dist, relative));
  }
}

const cssFiles = (await readdir(resolve(dist, '_astro'))).filter((path) => path.endsWith('.css'));
const css = await Promise.all(cssFiles.map((path) => readFile(resolve(dist, '_astro', path), 'utf8')));
if (!css.some((content) => content.includes('prefers-reduced-motion'))) {
  throw new Error('Built CSS is missing reduced-motion styles');
}

const schedule = await readFile(resolve(dist, 'schedule/index.html'), 'utf8');
if ((schedule.match(/class="schedule-row/g) ?? []).length !== 13) {
  throw new Error('Schedule must render 12 weeks and one finals row');
}

const weekOne = await readFile(resolve(dist, 'weeks/01/index.html'), 'utf8');
for (const heading of ['Week 1 goals', 'The Four Lenses', 'Production case studies', 'Journal Entry 1']) {
  if (!weekOne.includes(heading)) throw new Error(`Week 1 page is missing: ${heading}`);
}

console.log(`Verified ${htmlFiles.length} pages, 12 weeks, finals, course assets, and base-path links.`);
