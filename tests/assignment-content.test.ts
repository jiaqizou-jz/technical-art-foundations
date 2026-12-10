import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { canvas } from '../src/data/canvas';
import { assignmentSchema } from '../src/lib/content-schema';

const directory = resolve(import.meta.dirname, '../src/content/assignments');

async function readAssignment(filename: string) {
  const source = await readFile(resolve(directory, filename), 'utf8');
  const [, frontmatter, instructions] = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)!;
  const metadata = Object.fromEntries(frontmatter.trim().split(/\r?\n/).map((line) => {
    const [, key, value] = line.match(/^([^:]+): (.+)$/)!;
    try { return [key, JSON.parse(value)]; }
    catch { return [key, value]; }
  }));
  return {
    slug: filename.replace(/\.md$/, ''),
    data: assignmentSchema.parse(metadata),
    instructions: instructions.trim(),
  };
}

const entries = await Promise.all((await readdir(directory)).filter((name) => name.endsWith('.md')).map(readAssignment));
const published = entries.filter(({ data }) => data.published);

describe('published Canvas assignments', () => {
  it('contains the exact set and order from the live assignment list', () => {
    const slugs = canvas.assignmentGroups.flatMap((group) => group.assignments);
    expect(slugs).toHaveLength(17);
    expect(new Set(slugs)).toEqual(new Set(published.map(({ slug }) => slug)));
    const ids = slugs.map((slug) => published.find((entry) => entry.slug === slug)!.data.canvasUrl.split('/').pop());
    expect(ids.map(Number)).toEqual([401682, 401644, 404821, 404823, 406985, 408122, 401643, 409177, 402061, 402053, 402054, 402056, 402062, 402063, 402064, 421492, 422503]);
  });

  it('matches Canvas groups and weights', () => {
    expect(canvas.assignmentGroups.map(({ title, weight }) => [title, weight])).toEqual([
      ['Assignments', 5], ['Discussions', 5], ['Midterm Project', 20], ['Rendering Project', 15],
      ['Final Project', 40], ['Post Assessment', 5], ['Professionalism', 10],
    ]);
    for (const group of canvas.assignmentGroups) {
      for (const slug of group.assignments) expect(published.find((entry) => entry.slug === slug)?.data.group).toBe(group.id);
    }
  });

  it.each([
    ['midterm-project-check-in', '2026-10-14', 5],
    ['rendering-project-original-shader', '2026-11-04', 10],
    ['final-project-checkpoint-1-scope-lock', '2026-11-18', 10],
    ['final-project-checkpoint-2', '2026-11-24', 10],
    ['final-project-submission-and-peer-review', '2026-12-02', 200],
    ['technical-art-post-assessment', '2026-12-02', 105],
    ['professionalism-attendance-and-studio-practice', undefined, 10],
  ])('keeps the posted date and points for %s', (slug, dueDate, points) => {
    const entry = published.find((item) => item.slug === slug)!;
    expect(entry.data.points).toBe(points);
    expect(entry.data.dueDate).toBe(dueDate);
    expect(entry.data.dueTime).toBe(dueDate ? '23:59' : undefined);
  });

  it('preserves current rubric text and rating scales', () => {
    expect(published.find(({ slug }) => slug === 'lab-1-think-like-a-technical-artist')?.instructions).toContain('Studio Practice Rubric');
    expect(published.find(({ slug }) => slug === 'journal-entry-1-technical-art-observation')?.instructions).toContain('No Evidence (0)');
    expect(published.find(({ slug }) => slug === 'final-project-submission-and-peer-review')?.instructions).toContain('Grading Rubric — 200 Points');
  });

  it('keeps enrollment, submissions, and unpublished work out of the public mirror', () => {
    for (const { instructions } of published) {
      expect(instructions).toBeTruthy();
      expect(instructions).not.toMatch(/<script|<iframe|\/submissions\/|<input|\$(?:CANVAS|IMS-CC)|verifier=/i);
    }
    expect(entries.find(({ slug }) => slug === 'journal-entry-3-technical-art-growth-reflection')?.data.published).toBe(false);
  });
});
