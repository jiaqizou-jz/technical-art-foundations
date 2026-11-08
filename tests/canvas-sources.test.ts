import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { canvasSources } from '../src/data/canvas-sources';
import { course } from '../src/data/course';

const assignmentsDirectory = fileURLToPath(new URL('../src/content/assignments', import.meta.url));

const assignmentIds = new Set(
  readdirSync(assignmentsDirectory)
    .filter((filename) => /\.mdx?$/.test(filename))
    .map((filename) => filename.replace(/\.mdx?$/, '')),
);

const resourceCategories = new Set<string>(course.resources.map(({ category }) => category));

const resolvesLocally = ({ kind, entryId, week }: (typeof canvasSources)[number]) => {
  if (kind === 'week') return course.weeks.some(({ number }) => number === week);
  if (kind === 'assignment') return entryId ? assignmentIds.has(entryId) : false;
  if (kind === 'resource') return entryId ? resourceCategories.has(entryId) : false;
  if (kind === 'material') return false;

  return entryId ? course.staff.some(({ email }) => email === entryId) : course.staff.length > 0;
};

describe('Canvas source manifest', () => {
  it('uses unique source identifiers except for explicit duplicate records', () => {
    const firstStatus = new Map<(typeof canvasSources)[number]['source'], (typeof canvasSources)[number]['status']>();

    for (const { source, status } of canvasSources) {
      if (firstStatus.has(source)) {
        expect([status, firstStatus.get(source)]).toContain('duplicate');
      } else {
        firstStatus.set(source, status);
      }
    }
  });

  it('uses stable Canvas URLs for string sources', () => {
    for (const { source } of canvasSources) {
      if (typeof source === 'string') {
        expect(source).toMatch(/^https:\/\/canvas\.duke\.edu\/.+/);
      }
    }
  });

  it('records every known Canvas module, page, assignment, item, and file source', () => {
    const knownSources = [
      161460, 161461, 163643, 163644, 163645, 163646, 163647, 163648,
      163649, 163650, 163651, 163652, 163653, 163671,
      347015, 347022, 347023, 989316, 347889, 997793, 1009012, 348666,
      357232, 357233, 357234, 357235, 357253, 358039, 358040,
      401644, 402043, 5370548,
    ];
    const sources = new Set(canvasSources.map(({ source }) => source));

    for (const source of knownSources) expect(sources).toContain(source);
  });

  it('maps every local week, assignment, resource category, and staff record', () => {
    for (const { number } of course.weeks) {
      expect(canvasSources.some(({ kind, week }) => kind === 'week' && week === number)).toBe(true);
    }

    for (const entryId of assignmentIds) {
      expect(canvasSources.some((source) => source.kind === 'assignment' && source.entryId === entryId)).toBe(true);
    }

    for (const entryId of resourceCategories) {
      expect(canvasSources.some((source) => source.kind === 'resource' && source.entryId === entryId)).toBe(true);
    }

    for (const { email } of course.staff) {
      expect(canvasSources.some((source) =>
        source.kind === 'staff' && (!source.entryId || source.entryId === email),
      )).toBe(true);
    }
  });

  it('resolves every migrated record to local content', () => {
    for (const source of canvasSources.filter(({ status }) => status === 'migrated')) {
      expect(resolvesLocally(source)).toBe(true);
    }
  });

  it('classifies direct Canvas materials as linked rather than migrated', () => {
    const materials = canvasSources.filter(({ kind }) => kind === 'material');

    expect(materials).toContainEqual({ kind: 'material', source: 5370548, status: 'linked' });
    expect(materials.some(({ status }) => status === 'migrated')).toBe(false);
  });

  it('uses only legal kinds and statuses', () => {
    const kinds = ['week', 'assignment', 'resource', 'material', 'staff'];
    const statuses = ['migrated', 'linked', 'duplicate', 'not-published', 'excluded-private'];

    for (const { kind, status } of canvasSources) {
      expect(kinds).toContain(kind);
      expect(statuses).toContain(status);
    }
  });

  it('uses duplicateOf only for duplicate records and points it to a real source', () => {
    const sources = new Set(canvasSources.map(({ source }) => source));

    for (const { status, duplicateOf } of canvasSources) {
      if (status === 'duplicate') {
        expect(duplicateOf).toBeDefined();
        expect(sources).toContain(duplicateOf);
      } else {
        expect(duplicateOf).toBeUndefined();
      }
    }
  });

  it('records unpublished Week 6, Week 11, Week 12, and final module states', () => {
    expect(canvasSources).toEqual(expect.arrayContaining([
      expect.objectContaining({ source: 163646, week: 6, status: 'not-published' }),
      expect.objectContaining({ source: 163651, week: 11, status: 'not-published' }),
      expect.objectContaining({ source: 163652, week: 12, status: 'not-published' }),
      expect.objectContaining({ source: 163653, status: 'not-published' }),
    ]));
  });

  it('records category-level privacy guardrails without private content', () => {
    const privateCategories = new Set(
      canvasSources
        .filter(({ status }) => status === 'excluded-private')
        .map(({ entryId }) => entryId),
    );

    expect(privateCategories).toEqual(new Set([
      'student-submissions',
      'grades',
      'feedback',
      'private-comments',
      'discussion-replies',
    ]));
  });
});
