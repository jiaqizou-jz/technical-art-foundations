import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  hasBaseBoundary,
  isInvalidInternalTarget,
  resolveBuildTarget,
} from './build-targets.mjs';

// helpers

const assertIncludes = (html, phrases, context) => {
  for (const phrase of phrases) {
    if (!html.includes(phrase)) throw new Error(`${context} is missing: ${phrase}`);
  }
};

const assertExcludes = (html, phrases, context) => {
  for (const phrase of phrases) {
    if (html.includes(phrase)) throw new Error(`${context} must not include: ${phrase}`);
  }
};

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const base = '/technical-art-foundations';
const weekPaths = Array.from({ length: 12 }, (_, index) => `weeks/${String(index + 1).padStart(2, '0')}/index.html`);
const labOnePath = 'assignments/lab-1-think-like-a-technical-artist/index.html';
const labOneHref = `${base}/assignments/lab-1-think-like-a-technical-artist/`;
const weekOneSlides = 'https://canvas.duke.edu/courses/87130/files/5370548?wrap=1';
const labOneSlug = 'lab-1-think-like-a-technical-artist';
const unpublishedSlug = 'journal-entry-3-technical-art-growth-reflection';
const unpublishedTitle = 'Journal Entry 3: Technical Art Growth Reflection';
const expectedWeekStatuses = [
  'Available',
  'Available',
  'Available',
  'Partial',
  'Available',
  'Not published',
  'Available',
  'Available',
  'Available',
  'Available',
  'Not published',
  'Not published',
];
const expected = [
  'index.html',
  'schedule/index.html',
  'topics/index.html',
  'assignments/index.html',
  'policies/index.html',
  'resources/index.html',
  'staff/index.html',
  labOnePath,
  ...weekPaths,
  '404.html',
  'images/anthony-monteagudo.jpg',
  'favicon.svg',
  'og-image.png',
];

for (const path of expected) await access(resolve(dist, path));

const htmlFiles = expected.filter((path) => path.endsWith('.html'));
for (const path of htmlFiles) {
  const html = await readFile(resolve(dist, path), 'utf8');
  if (!html.includes('<main id="main-content"')) throw new Error(`${path} is missing the main landmark`);

  assertExcludes(html, [
    `${base}/materials/week-01-intro-to-tech-art.pdf`,
    `${base}/materials/week-01-intro-to-tech-art.png`,
  ], `${path} local Week 1 materials`);

  const targets = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
  const invalid = targets.filter((target) => isInvalidInternalTarget(target, base));
  if (invalid.length) throw new Error(`${path} has unprefixed internal targets: ${invalid.join(', ')}`);

  for (const value of new Set(targets.filter((target) => hasBaseBoundary(target, base)))) {
    await access(resolveBuildTarget(dist, value, base));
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

const assignments = await readFile(resolve(dist, 'assignments/index.html'), 'utf8');
const labOne = await readFile(resolve(dist, labOnePath), 'utf8');
const assignmentRoutes = (await readdir(resolve(dist, 'assignments'))).sort();
const expectedAssignmentRoutes = ['index.html', labOneSlug];
if (assignmentRoutes.join('\n') !== expectedAssignmentRoutes.join('\n')) {
  throw new Error(`Unexpected assignment routes: ${assignmentRoutes.join(', ')}`);
}

assertIncludes(labOne, [
  '<h1>Lab 1: Think Like a Technical Artist</h1>',
  'Investigate production problems through the five-part Technical Art Lens before deciding what to change.',
  '<span>No due date posted</span>',
  '<span>5 points</span>',
  '<span>Assignments</span>',
  '<span>Answer key included</span>',
  `href="${base}/weeks/01/"`,
  'href="https://canvas.duke.edu/courses/87130/assignments/401644"',
  'Submit in Canvas',
  '<h2 id="prompt">Prompt</h2>',
  '<h2 id="class-materials">Class materials</h2>',
  `href="${weekOneSlides}"`,
  'href="https://www.documentation.beamng.com/modding/levels/level_creation/section1/"',
  '<h2 id="submission">Submission</h2>',
  '<h2 id="rubric">Rubric</h2>',
  '<h2 id="answer-key">Answer Key</h2>',
  '<h3 id="group-response">Group Response</h3>',
  'Asset Consistency',
  'Forest Performance',
  'The Tool Nobody Uses',
], 'Lab 1 assignment page');
assertExcludes(labOne, [
  'lab-1-answer-key',
  '5516574',
  `${base}/materials/week-01-intro-to-tech-art.pdf`,
  `${base}/materials/week-01-intro-to-tech-art.png`,
], 'Lab 1 assignment page');

assertIncludes(assignments, [
  `href="${labOneHref}"`,
  'id="assignments"',
  'id="journals"',
  'id="midterm"',
  'id="rendering"',
  'id="final-project"',
], 'assignments index');

const finalPhases = [
  ['Week 9', '5', 'Proposal'],
  ['Week 10', '5', 'Proof of Concept + Scope Lock'],
  ['Week 11', '5', 'Project Draft'],
  ['Week 11', '5', 'Peer Review'],
  ['Week 12', '12', 'Final Project + Portfolio Breakdown'],
  ['Week 12', '8', 'Final Presentation'],
];
if ((assignments.match(/class="phase-row"/g) ?? []).length !== finalPhases.length) {
  throw new Error('Assignments index must render all six final-project phases');
}
for (const [timing, weight, title] of finalPhases) {
  assertIncludes(assignments, [`${timing} · ${weight}%`, `<h3>${title}</h3>`], `final-project phase ${title}`);
}

const scheduleRows = [...schedule.matchAll(/<article class="schedule-row[^>]* data-week="(\d+)"[^>]*>(.*?)<\/article>/g)];
if (scheduleRows.length !== 12) throw new Error('Schedule must expose twelve weekly rows');
for (const [, week, html] of scheduleRows) {
  const hasLabOne = html.includes(`href="${labOneHref}"`);
  if (hasLabOne !== (week === '1')) throw new Error(`Schedule Week ${week} has the wrong Lab 1 association`);
}

const finalsRow = schedule.match(/<article class="schedule-row finals-row">(.*?)<\/article>/)?.[1];
if (!finalsRow) throw new Error('Schedule is missing the finals row');
assertIncludes(finalsRow, ['Course page & assignments', 'No final-project assignments published yet.'], 'finals row');
assertExcludes(finalsRow, ['class="assignment-list"', labOneHref], 'finals row');

for (const [index, status] of expectedWeekStatuses.entries()) {
  const week = index + 1;
  const slug = String(week).padStart(2, '0');
  const html = await readFile(resolve(dist, `weeks/${slug}/index.html`), 'utf8');
  const meta = html.match(/<div class="week-detail-meta[^>]*>(.*?)<\/div>/)?.[1];
  const pager = html.match(/<nav class="week-pager"[^>]*>(.*?)<\/nav>/)?.[1];
  const materialsList = html.match(/<ul class="materials-list clean-list">(.*?)<\/ul>/)?.[1] ?? '';
  const materialHrefs = [...materialsList.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);

  if (!meta?.includes(`<span class="status-label">${status}</span>`)) {
    throw new Error(`Week ${week} must render content status: ${status}`);
  }

  const expectedPagerLinks = week === 1 || week === 12 ? 1 : 2;
  if ((pager?.match(/class="week-pager-link/g) ?? []).length !== expectedPagerLinks) {
    throw new Error(`Week ${week} must render ${expectedPagerLinks} adjacent-week link(s)`);
  }

  const previous = String(week - 1).padStart(2, '0');
  const next = String(week + 1).padStart(2, '0');
  if (week === 1) {
    if (html.includes('rel="prev"')) throw new Error('Week 1 must not link to a previous week');
  } else if (!html.includes(`href="${base}/weeks/${previous}/" rel="prev"`)) {
    throw new Error(`Week ${week} is missing its previous-week link`);
  }

  if (week === 12) {
    if (html.includes('rel="next"')) throw new Error('Week 12 must not link to a next week');
  } else if (!html.includes(`href="${base}/weeks/${next}/" rel="next"`)) {
    throw new Error(`Week ${week} is missing its next-week link`);
  }

  if (html.includes('Download Week 1 slides')) {
    throw new Error(`Week ${week} contains stale Week 1 sidebar copy`);
  }

  if (new Set(materialHrefs).size !== materialHrefs.length) {
    throw new Error(`Week ${week} renders a duplicate material link`);
  }
  for (const href of materialHrefs) {
    if ((html.match(new RegExp(`href="${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g')) ?? []).length !== 1) {
      throw new Error(`Week ${week} must render its primary material exactly once: ${href}`);
    }
  }
  for (const item of materialsList.matchAll(/<li>(.*?)<\/li>/g)) {
    if (item[1].includes('href="https://canvas.duke.edu/') && !item[1].includes('<span class="status-label">Canvas</span>')) {
      throw new Error(`Week ${week} must label Canvas-authenticated materials`);
    }
  }

  const hasLabOne = html.includes(`href="${labOneHref}"`);
  if (hasLabOne !== (week === 1)) throw new Error(`Week ${week} has the wrong Lab 1 association`);
}

const weekOne = await readFile(resolve(dist, 'weeks/01/index.html'), 'utf8');
for (const heading of ['Learning objectives', 'The Four Lenses', 'Production case studies', 'Activities and assignments', weekOneSlides]) {
  if (!weekOne.includes(heading)) throw new Error(`Week 1 page is missing: ${heading}`);
}

const weekTwo = await readFile(resolve(dist, 'weeks/02/index.html'), 'utf8');
for (const phrase of ['Learning objectives', 'Technical Art Museum', 'Evidence → Diagnosis → Action → Verification', 'Activities and labs']) {
  if (!weekTwo.includes(phrase)) throw new Error(`Week 2 page is missing: ${phrase}`);
}
assertExcludes(weekTwo, ['Materials will be added when they are released'], 'Week 2 page');

const expectedWeekContent = new Map([
  [3, ['Learning objectives', 'Setup', 'Topics', 'Lab 3.1: Source Art Management Tool', 'Lab 3.2: UV Density Validator and Automation', 'https://canvas.duke.edu/courses/87130/files/5463221?wrap=1']],
  [4, ['Partial', 'Maya, USD, and UFE', 'USD Utility Tool', 'https://canvas.duke.edu/courses/87130/files/5507556?wrap=1']],
  [5, ['Learning objectives', 'In-class activities', 'Predict → Change → Observe → Explain', 'https://canvas.duke.edu/courses/87130/files/5726367?wrap=1']],
  [7, ['Python in Unreal &amp; Tool Review', 'Unreal Engine 5.7.4', 'Inspect → Preview → Apply → Verify', 'https://canvas.duke.edu/courses/87130/files/5726356?wrap=1']],
  [8, ['Rendering &amp; Shaders', 'Learning objectives', 'Activities and labs', 'Code, Nodes &amp; Rendering with Ned', 'During Ned’s guest session', 'Ned’s guest slides: Rasterization', 'https://canvas.duke.edu/courses/87130/files/5726674?wrap=1']],
  [9, ['Advanced Shaders &amp; Material Systems', 'Luke Schloemer', 'Laura Reyes', 'Predict → Change → Compare → Reset']],
  [10, ['Profiling, Performance &amp; Optimization', 'Profiling workflow', 'Controlled comparison lab', 'Predict → Measure → Change → Compare']],
]);

for (const [week, phrases] of expectedWeekContent) {
  const slug = String(week).padStart(2, '0');
  const html = await readFile(resolve(dist, `weeks/${slug}/index.html`), 'utf8');
  assertIncludes(html, phrases, `Week ${week} page`);
}

const expectedResourceLinks = new Map([
  [3, `${base}/resources/#python-automation`],
  [4, `${base}/resources/#maya-usd`],
  [7, `${base}/resources/#unreal-tooling`],
  [8, `${base}/resources/#shaders-materials`],
  [9, `${base}/resources/#shaders-materials`],
  [10, `${base}/resources/#profiling-optimization`],
]);

for (const [week, href] of expectedResourceLinks) {
  const slug = String(week).padStart(2, '0');
  const html = await readFile(resolve(dist, `weeks/${slug}/index.html`), 'utf8');
  assertIncludes(html, [`href="${href}"`], `Week ${week} resources`);
}

const resources = await readFile(resolve(dist, 'resources/index.html'), 'utf8');
for (const id of ['python-automation', 'maya-usd', 'unreal-tooling', 'shaders-materials', 'profiling-optimization']) {
  assertIncludes(resources, [`<section id="${id}"`], `resources category ${id}`);
}

const weekTwelve = await readFile(resolve(dist, 'weeks/12/index.html'), 'utf8');
for (const [page, html] of [['assignments', assignments], ['schedule', schedule], ['week 12', weekTwelve]]) {
  assertExcludes(html, [unpublishedSlug, unpublishedTitle], `${page} page`);
}

const policies = await readFile(resolve(dist, 'policies/index.html'), 'utf8');
for (const heading of ['Attendance & Participation', 'Collaboration & Attribution', 'Generative AI']) {
  if (!policies.includes(heading)) throw new Error(`Policies page is missing: ${heading}`);
}

console.log(`Verified ${htmlFiles.length} pages, 12 weeks, Lab 1, finals, policies, course assets, and base-path links.`);
