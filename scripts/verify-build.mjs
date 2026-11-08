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
const weekOneSlides = 'https://canvas.duke.edu/courses/87130/files/5370548?wrap=1';
const unpublishedSlug = 'journal-entry-3-technical-art-growth-reflection';
const unpublishedTitle = 'Journal Entry 3: Technical Art Growth Reflection';
const expectedPublishedAssignments = [
  { slug: 'technical-art-pre-assessment', title: 'Technical Art Pre-Assessment', summary: 'Share your starting experience, interests, technical knowledge, and problem-solving approach.', group: 'assignments', groupLabel: 'Assignments', week: 1, due: 'Due Sep 3 at 11:59 PM ET', points: 0, canvasId: 401682, answer: 'Answer key not applicable' },
  { slug: 'lab-1-think-like-a-technical-artist', title: 'Lab 1: Think Like a Technical Artist', summary: 'Investigate production problems through the five-part Technical Art Lens before deciding what to change.', group: 'assignments', groupLabel: 'Assignments', week: 1, due: 'No due date posted', points: 5, canvasId: 401644, answer: 'Answer key not available', rubricTotal: 5 },
  { slug: 'lab-2-museum-investigation-document', title: 'Lab 2 - Museum Investigation Document', summary: 'Leave a clear investigation trail that another person can follow, even when a repair is blocked.', group: 'assignments', groupLabel: 'Assignments', week: 2, due: 'Due Sep 11 at 11:59 PM ET', points: 5, canvasId: 404821, answer: 'Answer key not available' },
  { slug: 'week-2-create-your-own-museum-exhibit', title: 'Week 2 Assignment - Create Your Own Museum Exhibit', summary: 'Build a resettable exhibit that makes one technical idea visible through a controlled comparison and repair.', group: 'assignments', groupLabel: 'Assignments', week: 2, due: 'Due Sep 16 at 11:59 PM ET', points: 5, canvasId: 404823, answer: 'Answer key not available' },
  { slug: 'week-3-build-a-small-python-tool', title: 'Week 3 Assignment - Build a Small Python Tool', summary: 'Automate one concrete production problem with a focused Python tool and a simple PySide interface.', group: 'assignments', groupLabel: 'Assignments', week: 3, due: 'Due Sep 30 at 11:59 PM ET', points: 5, canvasId: 406985, answer: 'Answer key not available' },
  { slug: 'week-4-usd-utility-tool', title: 'Week 4 USD Utility Tool', summary: 'Build a Maya PySide utility that makes assembled USD scenes easier for artists to load and operate on.', group: 'assignments', groupLabel: 'Assignments', week: 4, due: 'Due Oct 7 at 11:59 PM ET', points: 5, canvasId: 408122, answer: 'Answer key not available' },
  { slug: 'journal-entry-1-technical-art-observation', title: 'Journal Entry 1: Technical Art Observation', summary: 'Introduce yourself and examine the technical-art decisions behind a game feature or production challenge.', group: 'journals', groupLabel: 'Journals', week: 1, due: 'No due date posted', points: 10, canvasId: 401643, answer: 'Answer key not applicable', rubricTotal: 10 },
  { slug: 'journal-entry-2-midterm-proposal', title: 'Journal Entry 2: Midterm Proposal', summary: 'Define the user, production problem, interface, advanced feature, scope, and tests for your midterm Maya tool.', group: 'journals', groupLabel: 'Journals', week: 5, due: 'Due Oct 7 at 11:59 PM ET', points: 10, canvasId: 409177, answer: 'Answer key not applicable', rubricTotal: 10 },
  { slug: 'journal-entry-3-final-project-proposal', title: 'Journal Entry 3: Final Project Proposal', summary: 'Outline a focused technical-art project, its scope and starting point, two tests, and the first experiment.', group: 'journals', groupLabel: 'Journals', week: 10, due: 'Due Nov 11 at 11:59 PM ET', points: 5, canvasId: 402061, answer: 'Answer key not applicable', rubricTotal: 5 },
  { slug: 'midterm-project-check-in', title: 'Midterm Project Check-In', summary: 'Show concrete progress on the Maya tool, document a test and blocker, and prioritize the remaining work.', group: 'midterm', groupLabel: 'Midterm', phase: 'midterm', due: 'Due Oct 14 at 11:59 PM ET', points: 0, canvasId: 402053, answer: 'Answer key not applicable', rubricTotal: 10 },
  { slug: 'midterm-project-complete-tool-with-feature-extension', title: 'Midterm Project: Complete Tool with Feature Extension', summary: 'Deliver a usable Python tool with a PySide interface, engine or DCC integration, and one substantive advanced feature.', group: 'midterm', groupLabel: 'Midterm', phase: 'midterm', due: 'Due Oct 21 at 11:59 PM ET', points: 100, canvasId: 402054, answer: 'Answer key not applicable', rubricTotal: 100 },
  { slug: 'rendering-project-original-shader', title: 'Rendering Project: Original Shader', summary: 'Create and explain an original shader or material effect in the software that best supports the idea.', group: 'rendering', groupLabel: 'Rendering', phase: 'rendering', due: 'Due Nov 4 at 11:59 PM ET', points: 5, canvasId: 402056, answer: 'Answer key not applicable', evaluation: true },
  { slug: 'final-project-checkpoint-1-scope-lock', title: 'Final Project Checkpoint 1 - Scope Lock', summary: 'Demonstrate an initial implementation, lock a realistic core scope, and report a first test and next steps.', group: 'final-project', groupLabel: 'Final Project', phase: 'final-project', due: 'Due Nov 18 at 11:59 PM ET', points: 10, canvasId: 402062, answer: 'Answer key not applicable', rubricTotal: 10 },
  { slug: 'final-project-checkpoint-2', title: 'Final Project Checkpoint 2', summary: 'Show progress since scope lock, connect a new test to a revision, and make a dated finish plan.', group: 'final-project', groupLabel: 'Final Project', phase: 'final-project', due: 'Due Nov 24 at 11:59 PM ET', points: 10, canvasId: 402063, answer: 'Answer key not applicable', rubricTotal: 10 },
  { slug: 'final-project-submission-and-peer-review', title: 'Final Project Submission and Peer Review', summary: 'Deliver, document, and present a focused technical-art project supported by testing, reflection, and a reproducible handoff.', group: 'final-project', groupLabel: 'Final Project', phase: 'final-project', due: 'Due Dec 2 at 11:59 PM ET', points: 200, canvasId: 402064, answer: 'Answer key not applicable', rubricTotal: 200 },
];
const monthOrder = new Map('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').map((month, index) => [month, index]));
const assignmentDueOrder = ({ due }) => {
  const match = due.match(/^Due ([A-Z][a-z]{2}) (\d+)/);
  return match ? monthOrder.get(match[1]) * 32 + Number(match[2]) : Number.POSITIVE_INFINITY;
};
const sortExpectedAssignments = (assignments) => [...assignments].sort((first, second) =>
  assignmentDueOrder(first) - assignmentDueOrder(second) || first.title.localeCompare(second.title),
);
const assignmentPath = (slug) => `assignments/${slug}/index.html`;
const assignmentHref = (slug) => `${base}/assignments/${slug}/`;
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
  ...expectedPublishedAssignments.map(({ slug }) => assignmentPath(slug)),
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
    'speed' + '_grader',
    'submissions' + '?zip',
    'Last synchronized from ' + 'Canvas',
    'student ' + 'answers',
    'student ' + 'submissions',
    'private ' + 'feedback',
    'private ' + 'comments',
    'discussion ' + 'replies',
    '/grade' + 'book',
  ], `${path} local Week 1 materials`);

  const targets = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
  const mirroredMaterials = targets.filter((target) => target.startsWith(`${base}/materials/`) || target.startsWith('/materials/'));
  if (mirroredMaterials.length) throw new Error(`${path} links to local mirrored materials: ${mirroredMaterials.join(', ')}`);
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
const assignmentRoutes = (await readdir(resolve(dist, 'assignments'))).sort();
const expectedAssignmentRoutes = ['index.html', ...expectedPublishedAssignments.map(({ slug }) => slug)].sort();
if (assignmentRoutes.join('\n') !== expectedAssignmentRoutes.join('\n')) {
  throw new Error(`Unexpected assignment routes: ${assignmentRoutes.join(', ')}`);
}

for (const assignment of expectedPublishedAssignments) {
  const { slug, title, summary, groupLabel, week, phase, due, points, canvasId, answer, rubricTotal, evaluation } = assignment;
  const html = await readFile(resolve(dist, assignmentPath(slug)), 'utf8');
  const contextHref = week
    ? `${base}/weeks/${String(week).padStart(2, '0')}/`
    : `${base}/assignments/#${phase}`;
  const canvasHref = `https://canvas.duke.edu/courses/87130/assignments/${canvasId}`;

  assertIncludes(html, [
    `<h1>${title}</h1>`,
    summary,
    `<span>${due}</span>`,
    `<span>${points} ${points === 1 ? 'point' : 'points'}</span>`,
    `<span>${groupLabel}</span>`,
    `<span>${answer}</span>`,
    `href="${contextHref}"`,
    `href="${canvasHref}"`,
    'Submit in Canvas',
    '<h2 id="prompt">Prompt</h2>',
    '<h2 id="submission">Submission</h2>',
  ], `${title} assignment page`);

  if (rubricTotal) {
    assertIncludes(html, [
      '<h2 id="rubric">Rubric</h2>',
      `<strong>${rubricTotal} points total</strong>`,
    ], `${title} rubric`);
  }
  if (evaluation) assertIncludes(html, ['<h2 id="evaluation">Evaluation</h2>'], `${title} evaluation`);
}

const labOne = await readFile(resolve(dist, assignmentPath('lab-1-think-like-a-technical-artist')), 'utf8');
assertIncludes(labOne, [
  '<h2 id="class-materials">Class materials</h2>',
  `href="${weekOneSlides}"`,
  '<h2 id="submission">Submission</h2>',
  '<h2 id="rubric">Rubric</h2>',
  '<h3 id="group-response">Group Response</h3>',
], 'Lab 1 assignment page');
assertExcludes(labOne, [
  '<h2 id="answer-key">Answer Key</h2>',
  'Real-world reveal',
  'Asset Consistency',
  'lab-1-answer-key',
  '5516574',
  `${base}/materials/week-01-intro-to-tech-art.pdf`,
  `${base}/materials/week-01-intro-to-tech-art.png`,
], 'Lab 1 assignment page');

assertIncludes(assignments, [
  'id="assignments"',
  'id="journals"',
  'id="midterm"',
  'id="rendering"',
  'id="final-project"',
], 'assignments index');

for (const { slug, title } of expectedPublishedAssignments) {
  assertIncludes(assignments, [`href="${assignmentHref(slug)}"`, `>${title}</a>`], 'assignments index');
}

const expectedGroupOrder = new Map([
  ['assignments', ['technical-art-pre-assessment', 'lab-2-museum-investigation-document', 'week-2-create-your-own-museum-exhibit', 'week-3-build-a-small-python-tool', 'week-4-usd-utility-tool', 'lab-1-think-like-a-technical-artist']],
  ['journals', ['journal-entry-2-midterm-proposal', 'journal-entry-3-final-project-proposal', 'journal-entry-1-technical-art-observation']],
  ['midterm', ['midterm-project-check-in', 'midterm-project-complete-tool-with-feature-extension']],
  ['rendering', ['rendering-project-original-shader']],
  ['final-project', ['final-project-checkpoint-1-scope-lock', 'final-project-checkpoint-2', 'final-project-submission-and-peer-review']],
]);
const groupIds = [...expectedGroupOrder.keys()];
for (const [index, group] of groupIds.entries()) {
  const start = assignments.indexOf(`<section id="${group}"`);
  const end = index === groupIds.length - 1 ? assignments.length : assignments.indexOf(`<section id="${groupIds[index + 1]}"`);
  const section = assignments.slice(start, end);
  const links = [...section.matchAll(new RegExp(`href="${base}/assignments/([^/]+)/"`, 'g'))].map(([, slug]) => slug);
  const expectedLinks = expectedGroupOrder.get(group);
  if (links.join('\n') !== expectedLinks.join('\n')) {
    throw new Error(`${group} assignments are out of order: ${links.join(', ')}`);
  }
}

const finalProject = await readFile(resolve(dist, assignmentPath('final-project-submission-and-peer-review')), 'utf8');
assertIncludes(finalProject, [
  'The project prompt currently lists December 3; the course schedule lists December 10. Confirm the presentation date in Canvas.',
  'Hard submission deadline: TBD.',
  'Add automated validation:',
], 'final project date note and Side Quests');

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
  const expectedLinks = sortExpectedAssignments(expectedPublishedAssignments
    .filter((assignment) => assignment.week === Number(week)))
    .map(({ slug }) => assignmentHref(slug));
  const links = [...html.matchAll(new RegExp(`href="(${base}/assignments/[^/]+/)"`, 'g'))].map(([, href]) => href);
  if (links.join('\n') !== expectedLinks.join('\n')) {
    throw new Error(`Schedule Week ${week} has incorrect or unsorted assignment links: ${links.join(', ')}`);
  }
}

const finalsRow = schedule.match(/<article class="schedule-row finals-row">(.*?)<\/article>/)?.[1];
if (!finalsRow) throw new Error('Schedule is missing the finals row');
const expectedFinalLinks = sortExpectedAssignments(expectedPublishedAssignments
  .filter(({ phase }) => phase === 'final-project'))
  .map(({ slug }) => assignmentHref(slug));
assertIncludes(finalsRow, ['Course page & assignments', 'class="assignment-list"', ...expectedFinalLinks.map((href) => `href="${href}"`)], 'finals row');
assertExcludes(finalsRow, ['No final-project assignments published yet.'], 'finals row');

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

  const expectedAssignmentLinks = sortExpectedAssignments(expectedPublishedAssignments
    .filter((assignment) => assignment.week === week))
    .map(({ slug: assignmentSlug }) => assignmentHref(assignmentSlug));
  const assignmentLinks = [...html.matchAll(new RegExp(`href="(${base}/assignments/[^/]+/)"`, 'g'))].map(([, href]) => href);
  if (assignmentLinks.join('\n') !== expectedAssignmentLinks.join('\n')) {
    throw new Error(`Week ${week} has incorrect or unsorted assignment links: ${assignmentLinks.join(', ')}`);
  }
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

console.log(`Verified ${htmlFiles.length} pages, 12 weeks, ${expectedPublishedAssignments.length} assignments, finals, policies, course assets, and base-path links.`);
