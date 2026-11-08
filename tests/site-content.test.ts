import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const weeksDirectory = resolve(root, 'src/content/weeks');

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

  it('includes a Week 2 content entry without inventing unpublished materials', async () => {
    const source = await readFile(resolve(root, 'src/content/weeks/week-02.mdx'), 'utf8');
    expect(source).toContain('Game Assets, Pipelines, and Validation');
    expect(source).toContain('Materials will be added when they are released');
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
  });

  it('includes share and favicon assets', async () => {
    await expect(access(resolve(root, 'public/favicon.svg'))).resolves.toBeUndefined();
    await expect(access(resolve(root, 'public/og-image.png'))).resolves.toBeUndefined();
  });
});
