import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { assignmentSchema, assignmentSlugPattern } from '../src/lib/content-schema';
import { sortAssignments } from '../src/lib/site';

const root = resolve(import.meta.dirname, '..');
const assignmentsDirectory = resolve(root, 'src/content/assignments');

const readSource = (path: string) => readFile(resolve(root, path), 'utf8');

const readAssignment = async (filename: string) => {
  const source = await readFile(resolve(assignmentsDirectory, filename), 'utf8');
  const frontmatter = source.split('---')[1].trim();
  const data = Object.fromEntries(frontmatter.split('\n').map((line) => {
    const separator = line.indexOf(':');
    const key = line.slice(0, separator);
    const raw = line.slice(separator + 1).trim();
    const value = raw === 'true' || raw === 'false'
      ? raw === 'true'
      : /^\d+$/.test(raw)
        ? Number(raw)
        : raw.replace(/^['"]|['"]$/g, '');

    return [key, value];
  }));

  return {
    id: filename.replace(/\.mdx$/, ''),
    data: assignmentSchema.parse(data),
    source,
  };
};

describe('assignment collection', () => {
  it('uses the approved flat MDX-only assignment loader', async () => {
    const source = await readSource('src/content.config.ts');

    expect(source).toContain("glob({ base: './src/content/assignments', pattern: '*.mdx' })");
    expect(source).not.toContain("base: './src/content/assignments', pattern: '**/");
    expect(source).not.toContain("base: './src/content/assignments', pattern: '**/*.{md,mdx}'");
  });

  it('uses valid IDs and exactly one week or phase for every published entry', async () => {
    const filenames = (await readdir(assignmentsDirectory)).filter((filename) => filename.endsWith('.mdx'));
    const entries = await Promise.all(filenames.map(readAssignment));
    const published = entries.filter(({ data }) => data.published);

    expect(published.length).toBeGreaterThan(0);
    for (const { data } of entries) {
      expect([data.week, data.phase].filter((value) => value !== undefined)).toHaveLength(1);
    }
    for (const { id } of published) expect(assignmentSlugPattern.test(id)).toBe(true);
  });

  it('publishes the complete Lab 1 prompt, rubric, and authorized answer key', async () => {
    const { data, source } = await readAssignment('lab-1-think-like-a-technical-artist.mdx');

    expect(data).toEqual(expect.objectContaining({
      title: 'Lab 1: Think Like a Technical Artist',
      group: 'assignments',
      week: 1,
      published: true,
      timeZone: 'America/New_York',
      points: 5,
      canvasUrl: 'https://canvas.duke.edu/courses/87130/assignments/401644',
      answerKeyStatus: 'included',
    }));
    expect(data.dueDate).toBeUndefined();
    expect(data.dueTime).toBeUndefined();

    for (const phrase of [
      '## Prompt',
      'Technical Art Lens',
      'Problem',
      'Investigate',
      'Intervention',
      'Impact',
      'Tradeoff',
      '10–15 minutes',
      '2–3 minutes',
      'Assigned Problem:',
      'How could a Technical Artist approach this problem?',
      '| Technical Art Lens | Consider | Answer |',
      '## Submission',
      '## Rubric',
      'Engagement & Collaboration',
      'Technical Art Reasoning',
      'Communication',
      '## Answer Key',
      'Asset Consistency',
      'Forest Performance',
      'Animation Reuse',
      'Repetitive Material Setup',
      'Procedural Tool Without Art Direction',
      'Texture Quality Versus Memory',
      'It Looks Different in Engine',
      'The Tool Nobody Uses',
    ]) expect(source).toContain(phrase);

    expect(source.match(/#### (Problem|Investigate|Intervention|Impact|Tradeoff)/g)).toHaveLength(40);
    expect(source.match(/\*\*Real-world reveal:\*\*/g)).toHaveLength(8);
    expect(source).toContain('https://canvas.duke.edu/courses/87130/files/5370548?wrap=1');
    expect(source).not.toContain('/materials/week-01-intro-to-tech-art');
    expect(source).not.toContain('lab-1-answer-key');
    expect(source).not.toContain('5516574');
  });

  it('sorts collection lists with the shared dated-then-alphabetical helper', async () => {
    const component = await readSource('src/components/AssignmentList.astro');
    const entries = [
      { data: { title: 'Zulu undated' } },
      { data: { title: 'Beta same date', dueDate: '2026-09-01' } },
      { data: { title: 'Later', dueDate: '2026-10-01' } },
      { data: { title: 'Alpha same date', dueDate: '2026-09-01' } },
      { data: { title: 'Alpha undated' } },
    ];

    expect(component).toContain('sortAssignments(assignments)');
    expect(sortAssignments(entries).map(({ data }) => data.title)).toEqual([
      'Alpha same date',
      'Beta same date',
      'Later',
      'Alpha undated',
      'Zulu undated',
    ]);
  });

  it('records the known unpublished Journal Entry 3 without inventing its prompt', async () => {
    const { data, source } = await readAssignment('journal-entry-3-technical-art-growth-reflection.mdx');

    expect(data).toEqual(expect.objectContaining({
      title: 'Journal Entry 3: Technical Art Growth Reflection',
      group: 'journals',
      week: 12,
      published: false,
      timeZone: 'America/New_York',
      points: 0,
      canvasUrl: 'https://canvas.duke.edu/courses/87130/assignments/402043',
      answerKeyStatus: 'not-applicable',
    }));
    expect(data.dueDate).toBeUndefined();
    expect(data.dueTime).toBeUndefined();
    expect(source).toContain('The prompt is not published yet.');
  });
});

describe('assignment routes and cross-links', () => {
  it('builds published-only detail routes with complete metadata and context links', async () => {
    const source = await readSource('src/pages/assignments/[slug].astro');
    const staticPaths = source.slice(source.indexOf('export async function getStaticPaths'), source.indexOf('const { entry }'));

    expect(staticPaths).toContain("getCollection('assignments')");
    expect(staticPaths).toContain('.filter(({ data }) => data.published)');
    expect(source).toContain('data.title');
    expect(source).toContain('data.summary');
    expect(source).toContain('data.points');
    expect(source).toContain('No due date posted');
    expect(source).toContain('data.answerKeyStatus');
    expect(source).toContain('<Content components={mdxComponents} />');
    expect(source).toContain('Submit in Canvas');
    expect(source).toContain('data.canvasUrl');
    expect(source).toContain('/weeks/${String(data.week).padStart(2, \'0\')}/');
    expect(source).toContain('/assignments/#${data.phase}');
    expect(source).toContain('withBase(contextPath, base)');
  });

  it('groups published assignments under stable index anchors after grading categories', async () => {
    const source = await readSource('src/pages/assignments.astro');
    const anchors = ['assignments', 'journals', 'midterm', 'rendering', 'final-project'];

    expect(source).toContain("getCollection('assignments')");
    expect(source).toContain('.filter(({ data }) => data.published)');
    expect(source).toContain('course.gradingCategories.map');
    expect(source).toContain('<AssignmentList');
    expect(source.indexOf('course.gradingCategories.map')).toBeLessThan(source.indexOf('<AssignmentList'));
    const positions = anchors.map((anchor) => source.indexOf(`id: '${anchor}'`));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(source).not.toContain('use Canvas for prompts, rubrics');
    expect(source).not.toContain('Prompts and submissions live in Canvas');
  });

  it('keeps the six-phase course summary separate from assignment points', async () => {
    const source = await readSource('src/pages/assignments.astro');

    expect(source).toContain('course.finalProject.map');
    expect(source).toContain('phase.timing');
    expect(source).toContain('phase.weight');
    expect(source).toContain('phase.purpose');
    expect(source.indexOf('course.finalProject.map')).toBeLessThan(source.indexOf('<AssignmentList'));
  });

  it('renders local published assignment links on matching schedule and week rows', async () => {
    const [schedule, week] = await Promise.all([
      readSource('src/pages/schedule.astro'),
      readSource('src/pages/weeks/[slug].astro'),
    ]);

    for (const source of [schedule, week]) {
      expect(source).toContain("getCollection('assignments')");
      expect(source).toContain('data.published');
      expect(source).toContain('<AssignmentList');
    }

    expect(schedule).toContain('data.week === week.number');
    expect(schedule).toContain("data.phase === 'final-project'");
    expect(schedule).toContain('finalProjectAssignments');
    expect(schedule).not.toContain('course.finals.assignments');
    expect(schedule.match(/Course page & assignments/g)).toHaveLength(3);
    expect(week).toContain('data.week === week.number');
    expect(week).not.toContain('href={data.canvasUrl}');
  });

  it('verifies the built Lab 1 route and its local cross-links', async () => {
    const source = await readSource('scripts/verify-build.mjs');

    expect(source).toContain('assignments/lab-1-think-like-a-technical-artist/index.html');
    expect(source).toContain('/assignments/lab-1-think-like-a-technical-artist/');
    expect(source).toContain('/weeks/01/');
    expect(source).toContain('Submit in Canvas');
  });
});
