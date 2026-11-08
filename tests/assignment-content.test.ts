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

const assignmentInventory = [
  { id: 'technical-art-pre-assessment', title: 'Technical Art Pre-Assessment', group: 'assignments', week: 1, dueDate: '2026-09-03', dueTime: '23:59', points: 0, canvasId: 401682, answerKeyStatus: 'not-applicable', published: true },
  { id: 'lab-1-think-like-a-technical-artist', title: 'Lab 1: Think Like a Technical Artist', group: 'assignments', week: 1, points: 5, canvasId: 401644, answerKeyStatus: 'not-available', published: true },
  { id: 'lab-2-museum-investigation-document', title: 'Lab 2 - Museum Investigation Document', group: 'assignments', week: 2, dueDate: '2026-09-11', dueTime: '23:59', points: 5, canvasId: 404821, answerKeyStatus: 'not-available', published: true },
  { id: 'week-2-create-your-own-museum-exhibit', title: 'Week 2 Assignment - Create Your Own Museum Exhibit', group: 'assignments', week: 2, dueDate: '2026-09-16', dueTime: '23:59', points: 5, canvasId: 404823, answerKeyStatus: 'not-available', published: true },
  { id: 'week-3-build-a-small-python-tool', title: 'Week 3 Assignment - Build a Small Python Tool', group: 'assignments', week: 3, dueDate: '2026-09-30', dueTime: '23:59', points: 5, canvasId: 406985, answerKeyStatus: 'not-available', published: true },
  { id: 'week-4-usd-utility-tool', title: 'Week 4 Assignment - USD Utility Tool', group: 'assignments', week: 4, dueDate: '2026-10-07', dueTime: '23:59', points: 5, canvasId: 408122, answerKeyStatus: 'not-available', published: true },
  { id: 'journal-entry-1-technical-art-observation', title: 'Journal Entry 1: Technical Art Observation', group: 'journals', week: 1, points: 10, canvasId: 401643, answerKeyStatus: 'not-applicable', published: true },
  { id: 'journal-entry-2-midterm-proposal', title: 'Journal Entry 2: Midterm Proposal', group: 'journals', week: 5, dueDate: '2026-10-07', dueTime: '23:59', points: 10, canvasId: 409177, answerKeyStatus: 'not-applicable', published: true },
  { id: 'journal-entry-3-final-project-proposal', title: 'Journal Entry 3: Final Project Proposal', group: 'journals', week: 10, dueDate: '2026-11-11', dueTime: '23:59', points: 5, canvasId: 402061, answerKeyStatus: 'not-applicable', published: true },
  { id: 'journal-entry-3-technical-art-growth-reflection', title: 'Journal Entry 3: Technical Art Growth Reflection', group: 'journals', week: 12, points: 0, canvasId: 402043, answerKeyStatus: 'not-applicable', published: false },
  { id: 'midterm-project-check-in', title: 'Midterm Project Check-In', group: 'midterm', phase: 'midterm', dueDate: '2026-10-14', dueTime: '23:59', points: 0, canvasId: 402053, answerKeyStatus: 'not-applicable', published: true },
  { id: 'midterm-project-complete-tool-with-feature-extension', title: 'Midterm Project: Complete Tool with Feature Extension', group: 'midterm', phase: 'midterm', dueDate: '2026-10-21', dueTime: '23:59', points: 100, canvasId: 402054, answerKeyStatus: 'not-applicable', published: true },
  { id: 'rendering-project-original-shader', title: 'Rendering Project: Original Shader', group: 'rendering', phase: 'rendering', dueDate: '2026-11-04', dueTime: '23:59', points: 5, canvasId: 402056, answerKeyStatus: 'not-applicable', published: true },
  { id: 'final-project-checkpoint-1-scope-lock', title: 'Final Project Checkpoint 1 - Scope Lock', group: 'final-project', phase: 'final-project', dueDate: '2026-11-18', dueTime: '23:59', points: 10, canvasId: 402062, answerKeyStatus: 'not-applicable', published: true },
  { id: 'final-project-checkpoint-2', title: 'Final Project Checkpoint 2', group: 'final-project', phase: 'final-project', dueDate: '2026-11-24', dueTime: '23:59', points: 10, canvasId: 402063, answerKeyStatus: 'not-applicable', published: true },
  { id: 'final-project-submission-and-peer-review', title: 'Final Project Submission and Peer Review', group: 'final-project', phase: 'final-project', dueDate: '2026-12-02', dueTime: '23:59', points: 200, canvasId: 402064, answerKeyStatus: 'not-applicable', published: true },
] as const;

describe('assignment collection', () => {
  it('uses the approved flat MDX-only assignment loader', async () => {
    const source = await readSource('src/content.config.ts');

    expect(source).toContain("glob({ base: './src/content/assignments', pattern: '*.mdx' })");
    expect(source).not.toContain("base: './src/content/assignments', pattern: '**/");
    expect(source).not.toContain("base: './src/content/assignments', pattern: '**/*.{md,mdx}'");
  });

  it('matches the complete Canvas assignment inventory exactly', async () => {
    const filenames = (await readdir(assignmentsDirectory)).filter((filename) => filename.endsWith('.mdx'));
    const entries = await Promise.all(filenames.map(readAssignment));
    const published = entries.filter(({ data }) => data.published);

    expect(filenames).toHaveLength(16);
    expect(published).toHaveLength(15);
    expect(entries.map(({ id }) => id).sort()).toEqual(assignmentInventory.map(({ id }) => id).sort());

    for (const expected of assignmentInventory) {
      const entry = entries.find(({ id }) => id === expected.id)!;
      expect(entry.data).toEqual(expect.objectContaining({
        title: expected.title,
        group: expected.group,
        published: expected.published,
        timeZone: 'America/New_York',
        points: expected.points,
        canvasUrl: `https://canvas.duke.edu/courses/87130/assignments/${expected.canvasId}`,
        answerKeyStatus: expected.answerKeyStatus,
        ...('week' in expected ? { week: expected.week } : { phase: expected.phase }),
        ...('dueDate' in expected ? { dueDate: expected.dueDate, dueTime: expected.dueTime } : {}),
      }));
      if (!('dueDate' in expected)) {
        expect(entry.data.dueDate).toBeUndefined();
        expect(entry.data.dueTime).toBeUndefined();
      }
    }
    for (const { id } of published) expect(assignmentSlugPattern.test(id)).toBe(true);
  });

  it('keeps every published prompt and submission section complete and private surfaces absent', async () => {
    const entries = await Promise.all(assignmentInventory.map(({ id }) => readAssignment(`${id}.mdx`)));
    const published = entries.filter(({ data }) => data.published);
    const forbidden = [
      'speed' + '_grader',
      'submissions' + '?zip',
      'Last synchronized from ' + 'Canvas',
      'student ' + 'answers',
      'student ' + 'submissions',
      'private ' + 'feedback',
      'private ' + 'comments',
      'discussion ' + 'replies',
      '/grade' + 'book',
    ];

    for (const { source } of published) {
      expect(source).toContain('## Prompt');
      expect(source).toContain('## Submission');
      expect(source).not.toContain('/materials/');
      for (const phrase of forbidden) expect(source).not.toContain(phrase);
    }
  });

  it('preserves every formal Canvas rubric and its exact total', async () => {
    const rubrics = new Map([
      ['lab-1-think-like-a-technical-artist', 5],
      ['journal-entry-1-technical-art-observation', 10],
      ['journal-entry-2-midterm-proposal', 10],
      ['journal-entry-3-final-project-proposal', 5],
      ['midterm-project-check-in', 10],
      ['midterm-project-complete-tool-with-feature-extension', 100],
      ['final-project-checkpoint-1-scope-lock', 10],
      ['final-project-checkpoint-2', 10],
      ['final-project-submission-and-peer-review', 200],
    ]);

    for (const [id, total] of rubrics) {
      const { source } = await readAssignment(`${id}.mdx`);
      expect(source).toContain('## Rubric');
      expect(source).toContain(`**${total} points total**`);
    }

    const { source } = await readAssignment('rendering-project-original-shader.mdx');
    expect(source).toContain('## Evaluation');
    expect(source).not.toContain('## Rubric');
  });

  it('preserves high-risk assignment-specific requirements and the date conflict note', async () => {
    const expectedPhrases = new Map([
      ['technical-art-pre-assessment', ['independently', 'do not research', 'use AI tools', 'not graded for correctness', 'docs.google.com/forms']],
      ['lab-2-museum-investigation-document', ['one shared Google Doc per group', 'Evidence', 'Diagnosis', 'Action', 'Verification', 'Only one person']],
      ['week-2-create-your-own-museum-exhibit', ['Correct and Incorrect, one property apart', '2–4 minute video', 'labelled-screenshot PDF']],
      ['week-3-build-a-small-python-tool', ['simple PySide interface', 'representative test', 'outside its scope', 'three submission items']],
      ['week-4-usd-utility-tool', ['usd_loader_starter.py', 'ufe_cheatsheet.py', 'at least two buttons', 'Do not submit the USD scene files']],
      ['journal-entry-1-technical-art-observation', ['200–300 words', 'What did you observe?', 'Where might Technical Art be involved?', 'Why does it matter?', 'What would you investigate further?']],
      ['final-project-submission-and-peer-review', ['Max group size: 3', 'one Side Quest', '10 minutes', 'All four deliverables', 'Hard submission deadline: TBD', 'December 3', 'December 10', 'Confirm the presentation date in Canvas.', 'Add automated validation']],
    ]);

    for (const [id, phrases] of expectedPhrases) {
      const { source } = await readAssignment(`${id}.mdx`);
      for (const phrase of phrases) expect(source).toContain(phrase);
    }
  });

  it('publishes the complete Lab 1 prompt and rubric without answer material', async () => {
    const { data, source } = await readAssignment('lab-1-think-like-a-technical-artist.mdx');

    expect(data).toEqual(expect.objectContaining({
      title: 'Lab 1: Think Like a Technical Artist',
      group: 'assignments',
      week: 1,
      published: true,
      timeZone: 'America/New_York',
      points: 5,
      canvasUrl: 'https://canvas.duke.edu/courses/87130/assignments/401644',
      answerKeyStatus: 'not-available',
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
    ]) expect(source).toContain(phrase);

    expect(source).toContain('https://canvas.duke.edu/courses/87130/files/5370548?wrap=1');
    expect(source).not.toContain('## Answer Key');
    expect(source).not.toContain('Real-world reveal');
    expect(source).not.toContain('Asset Consistency');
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
    expect(source).not.toContain('target="_blank"');
    expect(source).toContain('/weeks/${String(data.week).padStart(2, \'0\')}/');
    expect(source).toContain('/assignments/#${data.phase}');
    expect(source).toContain('withBase(contextPath, base)');
    expect(source).not.toContain('any published answer key');
    expect(source).toContain('instructions and any available rubric or evaluation guidance');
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
    expect(source).not.toContain('published answer keys');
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

  it('verifies all published routes, metadata, Canvas links, and local cross-links', async () => {
    const source = await readSource('scripts/verify-build.mjs');

    expect(source).toContain("resolve(root, 'src/content/assignments')");
    expect(source).toContain('readAssignmentSources');
    expect(source).toContain('.filter(({ data }) => data.published)');
    expect(source).not.toContain('expectedPublishedAssignments');
    expect(source).toContain('assignmentRoutes');
    expect(source).toContain('contextHref');
    expect(source).toContain('canvasUrl');
    expect(source).toContain('rubricTotal');
    expect(source).toContain('Submit in Canvas');
  });
});
