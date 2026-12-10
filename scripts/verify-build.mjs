import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { hasBaseBoundary, isInvalidInternalTarget, resolveBuildTarget } from './build-targets.mjs';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const base = '/technical-art-foundations';
const canvas = JSON.parse(await readFile(resolve(root, 'src/data/canvas-course.json'), 'utf8'));
const decks = JSON.parse(await readFile(resolve(root, 'src/data/slide-downloads.json'), 'utf8'));
const deckBySource = new Map(Object.entries(decks).map(([slug, deck]) => [deck.sourceUrl, slug]));
const release = 'https://github.com/jiaqizou-jz/technical-art-foundations/releases/download/fall-2026-instructor-slides';
const read = (name) => readFile(resolve(dist, name), 'utf8');
const escapeAttribute = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const assignmentUrl = (slug) => `${base}/assignments/${slug}/`;
const weekUrl = (week) => `${base}/weeks/${String(week).padStart(2, '0')}/`;

const expectedRoutes = [
  'index.html', 'schedule/index.html', 'assignments/index.html', 'policies/index.html', 'topics/index.html',
  'resources/index.html', 'staff/index.html', 'field-guide/index.html', 'slides/index.html', 'search/index.html', '404.html',
  ...Object.keys(decks).map((slug) => `slides/${slug}/index.html`),
  ...canvas.modules.filter((module) => module.week).map((module) => `weeks/${module.slug.slice(-2)}/index.html`),
  ...canvas.pages.map(({ slug }) => `canvas-pages/${slug}/index.html`),
  ...canvas.assignmentGroups.flatMap(({ assignments }) => assignments.map((slug) => `assignments/${slug}/index.html`)),
];
assert.deepEqual(
  (await readdir(dist, { recursive: true })).map((name) => name.replaceAll('\\', '/')).filter((name) => name.endsWith('.html')).sort(),
  expectedRoutes.sort(),
);

const modulesPage = await read('schedule/index.html');
assert.deepEqual([...modulesPage.matchAll(/data-canvas-module="([^"]+)"/g)].map(([, slug]) => slug), canvas.modules.map(({ slug }) => slug));
assert.deepEqual([...modulesPage.matchAll(/data-canvas-item="([^"]+)"/g)].map(([, id]) => id), canvas.modules.flatMap(({ items }) => items.map(({ id }) => id)));

for (const module of canvas.modules) {
  for (const item of module.items) {
    const href = item.assignment ? assignmentUrl(item.assignment) : item.page ? `${base}/canvas-pages/${item.page}/` : item.url;
    assert(modulesPage.includes(`href="${escapeAttribute(href)}"`), `Missing module link for ${item.title}`);
  }
  if (!module.week) continue;
  const page = await read(`weeks/${module.slug.slice(-2)}/index.html`);
  assert(page.includes('id="lecture-notes"'), `Missing lecture takeaways on Week ${module.week}`);
  assert(page.includes('id="related-weeks"'), `Missing related topics on Week ${module.week}`);
  assert.deepEqual([...page.matchAll(/data-canvas-item="([^"]+)"/g)].map(([, id]) => id), module.items.map(({ id }) => id));
  assert(module.slides.length > 0, `Week ${module.week} needs a slides link`);
  for (const { url } of module.slides) {
    const slug = deckBySource.get(url);
    const href = slug ? `${base}/slides/${slug}/` : url;
    assert(page.includes(`href="${escapeAttribute(href)}"`), `Missing slides on Week ${module.week}`);
    if (slug) assert(page.includes(`href="${release}/${decks[slug].file}"`), `Missing download on Week ${module.week}`);
  }
  if (module.week > 1) assert(page.includes(`href="${weekUrl(module.week - 1)}" rel="prev"`));
  if (module.week < 12) assert(page.includes(`href="${weekUrl(module.week + 1)}" rel="next"`));
}

const slidesPage = await read('slides/index.html');
assert.deepEqual(
  [...slidesPage.matchAll(/data-slide-url="([^"]+)"/g)].map(([, url]) => url.replaceAll('&amp;', '&')),
  canvas.modules.flatMap(({ slides }) => slides.map(({ url }) => url)),
);
assert.equal(deckBySource.size, Object.keys(decks).length, 'Each instructor deck needs a distinct Canvas source');
for (const [slug, deck] of Object.entries(decks)) {
  const href = `${release}/${deck.file}`;
  assert.match(deck.sha256, /^[0-9a-f]{64}$/);
  assert(slidesPage.includes(`href="${href}"`), `Missing download for ${slug}`);
  const page = await read(`slides/${slug}/index.html`);
  assert(page.includes(`href="${href}"`));
  assert(page.includes(`href="${escapeAttribute(deck.sourceUrl)}"`));
  assert(page.includes('id="lecture-notes"'));
  assert.match(page, /href="#slide-\d+"/);
  assert.match(page, /<h3 id="slide-\d+"/);
}
for (const { url } of canvas.modules.flatMap(({ slides }) => slides)) {
  if (!deckBySource.has(url)) assert(slidesPage.includes(`href="${escapeAttribute(url)}"`), `Missing contributor link ${url}`);
}
const searchPage = await read('search/index.html');
assert(!searchPage.includes('data-pagefind-body'));
assert((await read('index.html')).includes(`action="${base}/search/"`));
await access(resolve(dist, 'pagefind/pagefind.js'));
const searchIndex = JSON.parse(await read('pagefind/pagefind-entry.json'));
assert.equal(searchIndex.languages.en.page_count, expectedRoutes.length - 2);

const assignmentsPage = await read('assignments/index.html');
assert.deepEqual([...assignmentsPage.matchAll(/data-canvas-assignment-group="([^"]+)"/g)].map(([, id]) => id), canvas.assignmentGroups.map(({ id }) => id));
for (const group of canvas.assignmentGroups) {
  const section = assignmentsPage.split(`data-canvas-assignment-group="${group.id}"`)[1].split('</section>')[0];
  assert(section.includes(`${group.weight}% of course grade`));
  const links = [...section.matchAll(/href="([^"]+\/assignments\/[^"]+)"/g)].map(([, url]) => url);
  assert.deepEqual(links, group.assignments.map(assignmentUrl));
  for (const slug of group.assignments) {
    const page = await read(`assignments/${slug}/index.html`);
    assert.match(page, /href="https:\/\/canvas\.duke\.edu\/courses\/87130\/assignments\/\d+"/);
    assert.match(page, /class="prose assignment-prose canvas-course-content"[^>]*>\s*<(?:p|div|h[2-6]|ul|ol)/);
    assert.match(page, /\b\d+ points?\b/);
  }
}

const fieldGuide = await read('field-guide/index.html');
const fieldNotes = await read('downloads/technical-art-field-notes.md');
for (const name of ['technical-art-field-notes.md', 'technical-art-handoff-worksheet.md']) {
  assert(fieldGuide.includes(`href="${base}/downloads/${name}"`));
  await access(resolve(dist, 'downloads', name));
}
assert.deepEqual([...fieldNotes.matchAll(/^## Week (\d+) · /gm)].map(([, week]) => Number(week)), Array.from({ length: 12 }, (_, index) => index + 1));
assert(!fieldNotes.includes('https://canvas.duke.edu/'));
assert(!fieldNotes.includes('](/'));

const allPages = new Map(await Promise.all(expectedRoutes.map(async (route) => [resolve(dist, route), await read(route)])));
for (const [path, page] of allPages) {
  assert(page.includes(`href="${base}/search/"`), `Missing site search on ${path}`);
  assert(!page.includes('Lab 1 - Instructor Outline'), `Unpublished instructor outline in ${path}`);
  for (const [, targetValue] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = targetValue.replaceAll('&amp;', '&');
    assert(!isInvalidInternalTarget(target, base), `Internal link missing base in ${path}: ${target}`);
    assert(!/^(?:javascript:|data:text\/html)/i.test(target), `Unsafe link in ${path}`);
    assert(!/\$(?:CANVAS|IMS-CC|WIKI_REFERENCE)|(?:verifier|access_token)=/i.test(target), `Unresolved or private link in ${path}: ${target}`);
    const local = hasBaseBoundary(target, base);
    if (local) await access(resolveBuildTarget(dist, target, base));
    const fragment = (local || target.startsWith('#')) && target.split('#')[1];
    if (fragment) {
      const destination = local ? allPages.get(resolveBuildTarget(dist, target, base)) : page;
      assert(destination?.includes(`id="${decodeURIComponent(fragment)}"`), `Missing internal fragment in ${path}: ${target}`);
    }
  }
}

console.log(`Verified ${allPages.size} pages, ${canvas.modules.length} Canvas modules, published assignments in Canvas order, and all 12 weeks of slides.`);
