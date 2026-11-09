import { existsSync } from 'node:fs';
import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { course } from '../src/data/course';

const root = resolve(import.meta.dirname, '..');
const weeksDirectory = resolve(root, 'src/content/weeks');
const weekOneSlides = 'https://canvas.duke.edu/courses/87130/files/5370548?wrap=1';

const readWeek = (week: number) => readFile(
  resolve(weeksDirectory, `week-${String(week).padStart(2, '0')}.mdx`),
  'utf8',
);

const readWeekFrontmatter = async (filename: string) => {
  const source = await readFile(resolve(weeksDirectory, filename), 'utf8');
  const frontmatter = source.split('---')[1].trim();
  const data = Object.fromEntries(frontmatter.split('\n').map((line) => line.split(/:\s+/, 2)));

  return {
    fields: Object.keys(data).sort(),
    week: Number(data.week),
    contentStatus: data.contentStatus,
  };
};

describe('new public course content', () => {
  it('includes a policies page grounded in the syllabus', async () => {
    const source = await readFile(resolve(root, 'src/pages/policies.astro'), 'utf8');
    for (const phrase of [
      'Attendance & Participation',
      'Collaboration & Attribution',
      'Academic Integrity',
      'Generative AI',
      'Accessibility',
      'Student Support',
    ]) {
      expect(source).toContain(phrase);
    }
  });

  it('publishes useful static teaching sections for every released week', async () => {
    const expected = new Map([
      [1, ['## Learning objectives', '## Agenda', '## Activities and assignments']],
      [2, ['## Learning objectives', '## Investigation workflow', '## Activities and labs']],
      [3, ['## Learning objectives', '## Setup', '## Topics', '## Activities and labs', '## Resources']],
      [4, ['## Maya, USD, and UFE', '## Assignment context', '## Resources']],
      [5, ['## Learning objectives', '## Topics', '## In-class activities']],
      [7, ['## Learning objectives', '## Setup', '## Topics', '## Activities and labs', '## Resources']],
      [8, ['## Learning objectives', '## Setup', '## Topics', '## Activities and labs', '## Resources']],
      [9, ['## Learning objectives', '## Setup', '## Topics', '## Activities and workshop', '## Resources']],
      [10, ['## Learning objectives', '## Setup', '## Topics', '## Activities and lab', '## Resources']],
    ]);

    for (const [week, phrases] of expected) {
      const source = await readWeek(week);
      for (const phrase of phrases) expect(source, `Week ${week}`).toContain(phrase);
    }
  });

  it('publishes the authoritative weekly workflows and guest attribution', async () => {
    const expected = new Map([
      [2, ['Technical Art Museum', 'Evidence → Diagnosis → Action → Verification', 'Lab 2', 'Create an exhibit']],
      [3, ['mayapy.exe', 'INSTALL_MAYA_MODULE.py', 'Lab 3.1: Source Art Management Tool', 'Lab 3.2: UV Density Validator and Automation']],
      [4, ['USD Utility Tool']],
      [5, ['vectors', 'coordinate spaces', 'transforms', 'rotations', 'Predict → Change → Observe → Explain']],
      [7, ['Unreal Engine 5.7.4', 'Actors, components, and assets', 'Inspect → Preview → Apply → Verify']],
      [8, ['renderer, shader, material, and material instance', 'Code, Nodes & Rendering with Ned', 'During Ned’s guest session', 'Predict → Change → Compare → Explain']],
      [9, ['Luke Schloemer', 'Laura Reyes', 'Predict → Change → Compare → Reset']],
      [10, ['Predict → Measure → Change → Compare', 'measurement', 'tradeoff']],
    ]);

    for (const [week, phrases] of expected) {
      const source = await readWeek(week);
      for (const phrase of phrases) expect(source, `Week ${week}`).toContain(phrase);
    }
  });

  it('keeps primary weekly materials canonical in course data', async () => {
    for (const week of course.weeks) {
      const source = await readWeek(week.number);

      for (const href of week.materials.flatMap(({ href }) => href ?? [])) {
        expect(source, `Week ${week.number} duplicates ${href}`).not.toContain(href);
      }
    }
  });

  it('links weekly conceptual references to one internal resource category', async () => {
    const expected = new Map([
      [3, '/resources/#python-automation'],
      [4, '/resources/#maya-usd'],
      [7, '/resources/#unreal-tooling'],
      [8, '/resources/#shaders-materials'],
      [9, '/resources/#shaders-materials'],
      [10, '/resources/#profiling-optimization'],
    ]);

    for (const [week, href] of expected) {
      const source = await readWeek(week);
      expect(source).toContain(`](${href})`);
      expect(source.match(/\]\(\/resources\/#/g)).toHaveLength(1);
    }
  });

  it('keeps unreleased weeks honest and free of invented links', async () => {
    for (const week of [6, 11, 12]) {
      const source = await readWeek(week);
      expect(source).toContain('contentStatus: not-published');
      expect(source).not.toMatch(/\[[^\]]+\]\([^)]+\)/);
      expect(source).not.toContain('href=');
    }
  });

  it('uses the Canvas Week 1 slides without local PDF or thumbnail links', async () => {
    const [weekOne, labOne] = await Promise.all([
      readWeek(1),
      readFile(resolve(root, 'src/content/assignments/lab-1-think-like-a-technical-artist.mdx'), 'utf8'),
    ]);

    expect(weekOne).not.toContain(weekOneSlides);
    expect(labOne).toContain(weekOneSlides);
    expect(labOne).not.toContain('/materials/week-01-intro-to-tech-art');
  });

  it('publishes exactly one content entry for each week', async () => {
    const filenames = (await readdir(weeksDirectory)).filter((filename) => filename.endsWith('.mdx')).sort();
    const entries = await Promise.all(filenames.map(readWeekFrontmatter));

    expect(filenames).toEqual(Array.from({ length: 12 }, (_, index) => `week-${String(index + 1).padStart(2, '0')}.mdx`));
    expect(entries.map(({ week }) => week)).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    expect(new Set(entries.map(({ week }) => week))).toHaveLength(12);
    expect(entries.every(({ fields }) => fields.join(',') === 'contentStatus,summary,updatedAt,week')).toBe(true);
  });

  it('records the exact weekly content states', async () => {
    const filenames = (await readdir(weeksDirectory)).filter((filename) => filename.endsWith('.mdx')).sort();
    const entries = await Promise.all(filenames.map(readWeekFrontmatter));

    expect(Object.fromEntries(entries.map(({ week, contentStatus }) => [week, contentStatus]))).toEqual({
      1: 'available',
      2: 'available',
      3: 'available',
      4: 'partial',
      5: 'available',
      6: 'not-published',
      7: 'available',
      8: 'available',
      9: 'available',
      10: 'available',
      11: 'not-published',
      12: 'not-published',
    });
  });

  it('filters unpublished assignments before rendering week assignment links', async () => {
    const source = await readFile(resolve(root, 'src/pages/weeks/[slug].astro'), 'utf8');
    const publishedFilter = '.filter(({ data }) => data.published && data.week === week.number)';
    const staticPaths = source.slice(source.indexOf('export async function getStaticPaths'), source.indexOf('const { entry, week }'));

    expect(source).toContain("getCollection('weeks')");
    expect(source).toContain("getCollection('assignments')");
    expect(staticPaths).not.toContain('published');
    expect(source).toContain(publishedFilter);
    expect(source).toContain('<AssignmentList');
    expect(source).toContain('<WeekPager');
    expect(source).toContain('<Content components={mdxComponents} />');
    expect(source.indexOf(publishedFilter)).toBeLessThan(source.indexOf('<AssignmentList'));
  });

  it('links all weeks and displays collection-backed states across course maps', async () => {
    const [overview, schedule, topics, weekCard] = await Promise.all([
      readFile(resolve(root, 'src/pages/index.astro'), 'utf8'),
      readFile(resolve(root, 'src/pages/schedule.astro'), 'utf8'),
      readFile(resolve(root, 'src/pages/topics.astro'), 'utf8'),
      readFile(resolve(root, 'src/components/WeekCard.astro'), 'utf8'),
    ]);

    for (const source of [overview, schedule, topics]) {
      expect(source).toContain("getCollection('weeks')");
      expect(source).toContain('contentStatus');
      expect(source).not.toContain('linkedWeeks');
    }

    expect(overview).not.toContain('course.weeks.slice');
    expect(schedule).toContain('course.weeks.map');
    expect(topics).toContain('weeks.map');
    expect(weekCard).toContain('Available');
    expect(weekCard).toContain('Partial');
    expect(weekCard).toContain('Not published');
    expect(weekCard).toContain('/weeks/${week.slug}/');
  });

  it('uses shared material and pager components without stale Week 1 sidebar copy', async () => {
    const sources = await Promise.all([
      readFile(resolve(root, 'src/pages/weeks/[slug].astro'), 'utf8'),
      readFile(resolve(root, 'src/components/MaterialsList.astro'), 'utf8'),
      readFile(resolve(root, 'src/components/WeekPager.astro'), 'utf8'),
    ]);

    expect(sources.join('\n')).not.toContain('Download Week 1 slides');
    expect(sources[0]).toContain('<MaterialsList');
    expect(sources[1]).toContain("material.kind === 'canvas'");
    expect(sources[1]).toContain('<span class="status-label">Canvas</span>');
    expect(sources[2]).toContain('week - 1');
    expect(sources[2]).toContain('week + 1');
  });

  it('stacks narrow Schedule material links without changing Week material lists', async () => {
    const [schedule, styles, weekPage] = await Promise.all([
      readFile(resolve(root, 'src/pages/schedule.astro'), 'utf8'),
      readFile(resolve(root, 'src/styles/global.css'), 'utf8'),
      readFile(resolve(root, 'src/pages/weeks/[slug].astro'), 'utf8'),
    ]);

    expect(schedule).toContain('<div class="schedule-materials">');
    expect(styles).toMatch(/\.schedule-materials \.materials-list li\s*{[^}]*flex-direction:\s*column;/s);
    expect(styles).toMatch(/grid-template-columns:\s*7rem minmax\(15rem, 1\.4fr\) minmax\(15rem, 1fr\) minmax\(10\.5rem, \.8fr\);/);
    expect(weekPage).not.toContain('schedule-materials');
    expect(weekPage).toContain('<MaterialsList materials={week.materials} />');
  });

  it('verifies all twelve built week routes after the build', async () => {
    const source = await readFile(resolve(root, 'scripts/verify-build.mjs'), 'utf8');

    expect(source).toContain('expectedWeekStatuses');
    expect(source).toContain('Array.from({ length: 12 }');
    expect(source).toContain('rel="prev"');
    expect(source).toContain('rel="next"');
    expect(source).toContain('Download Week 1 slides');
    expect(source).toContain(weekOneSlides);
    expect(source).toContain('local Week 1 materials');
    expect(source).toContain('materialHrefs');
    expect(source).toContain('/resources/#python-automation');
  });

  it('anchors every resource category for direct weekly links', async () => {
    const [page, styles] = await Promise.all([
      readFile(resolve(root, 'src/pages/resources.astro'), 'utf8'),
      readFile(resolve(root, 'src/styles/global.css'), 'utf8'),
    ]);

    expect(page).toContain('<section id={category.id} class="resource-section">');
    expect(styles).toMatch(/\.resource-section\s*{[^}]*scroll-margin-top:\s*5\.5rem;/s);
  });

  it('includes share and favicon assets', async () => {
    await expect(access(resolve(root, 'public/favicon.svg'))).resolves.toBeUndefined();
    await expect(access(resolve(root, 'public/og-image.png'))).resolves.toBeUndefined();
  });

  it('keeps course materials as direct links instead of checked-in files', async () => {
    const materialsDirectory = resolve(root, 'public/materials');
    const entries = existsSync(materialsDirectory)
      ? await readdir(materialsDirectory, { recursive: true, withFileTypes: true })
      : [];

    expect(entries.filter((entry) => entry.isFile()).map(({ name }) => name)).toEqual([]);
    expect(existsSync(resolve(root, 'src/data/material-sources.ts'))).toBe(false);
  });
});
