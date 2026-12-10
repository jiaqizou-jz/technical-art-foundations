import { existsSync } from 'node:fs';
import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { course } from '../src/data/course';
import { canvas } from '../src/data/canvas';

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
  const data = Object.fromEntries(frontmatter.split(/\r?\n/).map((line) => line.split(/:\s+/, 2)));

  return {
    fields: Object.keys(data).sort(),
    week: Number(data.week),
    contentStatus: data.contentStatus,
  };
};

describe('new public course content', () => {
  it('carries the published syllabus page and original syllabus document', () => {
    expect(canvas.syllabusHtml).toContain('View Technical Art Fall 2026 Syllabus');
    expect(canvas.syllabusHtml).toMatch(/https:\/\/canvas\.duke\.edu\/courses\/87130\/files\/\d+/);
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

  it('publishes the Week 11 PCG lab and identifies the scope of the supplemental notes', async () => {
    expect(await readWeek(6)).toContain('Revisit the arm example');
    expect(await readWeek(11)).toContain('Reproduce the trail comparison');
    expect(await readWeek(12)).toContain('Test a handoff');
  });

  it('links original slides and newly posted PDFs without mirroring course files', () => {
    expect(canvas.modules.find((module) => module.week === 1)?.slides[0].url).toBe(weekOneSlides);
    expect(canvas.modules.find((module) => module.week === 4)?.slides[0].url).toContain('/files/5761118');
    expect(canvas.modules.find((module) => module.week === 6)?.slides[0].url).toContain('/files/5761119');
    expect(canvas.modules.find((module) => module.week === 12)?.slides[0].url).toContain('/files/5838012');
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
      6: 'partial',
      7: 'available',
      8: 'available',
      9: 'available',
      10: 'available',
      11: 'available',
      12: 'partial',
    });
  });

  it('uses the 14 published modules in order and preserves repeated module items', () => {
    expect(canvas.modules.map(({ slug }) => slug)).toEqual([
      'begin-here', ...Array.from({ length: 12 }, (_, index) => `week-${String(index + 1).padStart(2, '0')}`), 'final-project',
    ]);
    const weekTwo = canvas.modules.find((module) => module.week === 2)!;
    expect(weekTwo.items.filter(({ title }) => title === 'Museum Walkthrough Documents').map(({ id }) => id)).toEqual(['997793', '1009012']);
    expect(canvas.modules.flatMap(({ items }) => items)).toHaveLength(33);
    expect(JSON.stringify(canvas)).not.toContain('Lab 1 - Instructor Outline');
  });

  it('links every mirrored Canvas page to a known module and its original URL', () => {
    expect(canvas.pages).toHaveLength(16);
    for (const page of canvas.pages) {
      expect(canvas.modules.some(({ slug }) => slug === page.module)).toBe(true);
      expect(page.url).toMatch(/^https:\/\/canvas\.duke\.edu\/courses\/87130\//);
      expect(page.html.trim()).not.toBe('');
    }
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

  it('links course-only resources and discussions back to Duke Canvas', () => {
    const classHelp = canvas.modules[0].items.find((item) => item.kind === 'Discussion')!;
    expect(classHelp.page).toBeUndefined();
    expect(classHelp.url).toContain('/modules/items/989313');
    const answerKey = canvas.modules.find((module) => module.week === 1)!.items.find(({ title }) => title === 'Lab 1 Answer Key')!;
    expect(answerKey.page).toBeUndefined();
    expect(answerKey.url).toContain('/modules/items/989316');
  });

  it('uses Canvas content for the overview and source-linked board for course resources', () => {
    expect(canvas.homeHtml).toContain('Welcome to Technical Art');
    expect(canvas.pages.map(({ slug }) => slug)).toEqual(expect.arrayContaining(['week-1-overview', 'week-4-overview', 'week-6-overview', 'week-12-overview', 'pcg-resources']));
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
