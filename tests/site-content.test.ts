import { existsSync } from 'node:fs';
import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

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
      [1, ['## Learning objectives', '## Agenda', '## Activities and assignments', '## Resources']],
      [2, ['## Learning objectives', '## Investigation workflow', '## Activities and labs', '## Resources']],
      [3, ['## Learning objectives', '## Setup', '## Topics', '## Activities and labs', '## Resources']],
      [4, ['## Maya, USD, and UFE', '## Assignment context', '## Resources']],
      [5, ['## Learning objectives', '## Topics', '## In-class activities', '## Resources']],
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

  it('publishes the authoritative weekly workflows and direct resources', async () => {
    const expected = new Map([
      [2, ['Technical Art Museum', 'Evidence → Diagnosis → Action → Verification', 'Lab 2', 'Create an exhibit', 'https://canvas.duke.edu/courses/87130/files/folder/Tech%20Art%20Museum%20Walkthrough%20Documents']],
      [3, ['mayapy.exe', 'INSTALL_MAYA_MODULE.py', 'Lab 3.1: Source Art Management Tool', 'Lab 3.2: UV Density Validator and Automation', 'https://canvas.duke.edu/courses/87130/files/5463221?wrap=1']],
      [4, ['USD Utility Tool', 'https://canvas.duke.edu/courses/87130/files/5507556?wrap=1', 'https://canvas.duke.edu/courses/87130/files/5493618?wrap=1', 'https://canvas.duke.edu/courses/87130/files/5493684?wrap=1']],
      [5, ['vectors', 'coordinate spaces', 'transforms', 'rotations', 'Predict → Change → Observe → Explain', 'https://canvas.duke.edu/courses/87130/files/5726367?wrap=1', 'https://github.com/anthonymonteagudo/maya-week05-math-visualizer']],
      [7, ['Unreal Engine 5.7.4', 'Actors, components, and assets', 'Inspect → Preview → Apply → Verify', 'https://canvas.duke.edu/courses/87130/files/5726356?wrap=1', 'https://canvas.duke.edu/courses/87130/files/5726365?wrap=1', 'https://github.com/anthonymonteagudo/Week07-Unreal-Tooling/raw/refs/heads/main/Releases/Week07_Classroom.zip']],
      [8, ['renderer, shader, material, and material instance', 'Predict → Change → Compare → Explain', 'https://canvas.duke.edu/courses/87130/files/5726351?wrap=1', 'https://canvas.duke.edu/courses/87130/files/5726674?wrap=1', 'https://anthonymonteagudo.github.io/Week08-Shaders/', 'https://github.com/anthonymonteagudo/Week08-Shaders/archive/refs/heads/main.zip']],
      [9, ['Luke Schloemer', 'Laura Reyes', 'Predict → Change → Compare → Reset', 'https://canvas.duke.edu/courses/87130/files/5726362?wrap=1', 'https://canvas.duke.edu/courses/87130/files/5726359?wrap=1', 'https://github.com/anthonymonteagudo/Week09-Gallery/releases/download/week09-gallery-2026-10-29-v2/Week09-Gallery-Project.zip']],
      [10, ['Predict → Measure → Change → Compare', 'measurement', 'tradeoff', 'https://github.com/anthonymonteagudo/Week10-Profiling/releases/download/week10-teaching-materials-v2/Week10-Teaching-Kit.zip', 'https://github.com/anthonymonteagudo/Week10-Profiling/releases/tag/week10-ue57-optimization-lab-v4', 'https://github.com/anthonymonteagudo/Week10-Profiling/releases/tag/week10-ue57-comparison-demos-v2']],
    ]);

    for (const [week, phrases] of expected) {
      const source = await readWeek(week);
      for (const phrase of phrases) expect(source, `Week ${week}`).toContain(phrase);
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

    for (const source of [weekOne, labOne]) {
      expect(source).toContain(weekOneSlides);
      expect(source).not.toContain('/materials/week-01-intro-to-tech-art');
    }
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
    expect(sources[2]).toContain('week - 1');
    expect(sources[2]).toContain('week + 1');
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
