import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { canvasSources } from '../src/data/canvas-sources';
import { course } from '../src/data/course';
import { materialSources } from '../src/data/material-sources';

const root = fileURLToPath(new URL('..', import.meta.url));
const assignmentsDirectory = fileURLToPath(new URL('../src/content/assignments', import.meta.url));
const contentDirectories = [
  fileURLToPath(new URL('../src/content/weeks', import.meta.url)),
  assignmentsDirectory,
];

const assignmentIds = new Set(
  readdirSync(assignmentsDirectory)
    .filter((filename) => /\.mdx?$/.test(filename))
    .map((filename) => filename.replace(/\.mdx?$/, '')),
);

const resourceCategories = new Set<string>(course.resources.map(({ category }) => category));
const materialIds = new Set<string>(materialSources.flatMap(({ destination }) => destination ? [destination] : []));

const canvasFileId = (sourceUrl: string) => Number(new URL(sourceUrl).pathname.match(/\/files\/(\d+)$/)?.[1]);

const resolvesLocally = ({ kind, entryId, week, source }: (typeof canvasSources)[number]) => {
  if (kind === 'week') return course.weeks.some(({ number }) => number === week);
  if (kind === 'assignment') return entryId ? assignmentIds.has(entryId) : false;
  if (kind === 'resource') return entryId ? resourceCategories.has(entryId) : false;
  if (kind === 'material') {
    if (entryId) return materialIds.has(entryId);
    return typeof source === 'number' && materialSources.some(({ sourceUrl }) => canvasFileId(sourceUrl) === source);
  }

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

  it('maps every local week, assignment, resource category, material, and staff record', () => {
    for (const { number } of course.weeks) {
      expect(canvasSources.some(({ kind, week }) => kind === 'week' && week === number)).toBe(true);
    }

    for (const entryId of assignmentIds) {
      expect(canvasSources.some((source) => source.kind === 'assignment' && source.entryId === entryId)).toBe(true);
    }

    for (const entryId of resourceCategories) {
      expect(canvasSources.some((source) => source.kind === 'resource' && source.entryId === entryId)).toBe(true);
    }

    for (const { sourceUrl } of materialSources) {
      expect(canvasSources.some(({ kind, source }) => kind === 'material' && source === canvasFileId(sourceUrl))).toBe(true);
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

describe('material source inventory', () => {
  it('records the current Week 1 PDF and thumbnail derivatives', () => {
    expect(materialSources).toEqual(expect.arrayContaining([
      expect.objectContaining({
        sourceUrl: 'https://canvas.duke.edu/courses/87130/files/5370548?wrap=1',
        attribution: 'Course staff',
        destination: '/materials/week-01-intro-to-tech-art.pdf',
        fileType: 'application/pdf',
        byteSize: 14_802_171,
        disposition: 'mirrored',
      }),
      expect.objectContaining({
        sourceUrl: 'https://canvas.duke.edu/courses/87130/files/5370548?wrap=1',
        attribution: 'Course staff',
        destination: '/materials/week-01-intro-to-tech-art.png',
        fileType: 'image/png',
        byteSize: 725_276,
        disposition: 'mirrored',
      }),
    ]));
  });

  it('requires destinations and byte sizes only for mirrored files', () => {
    for (const source of materialSources) {
      if (source.disposition === 'mirrored') {
        expect(source.destination).toMatch(/^\/materials\//);
        expect(source.byteSize).toBeGreaterThan(0);
      } else {
        expect(source.destination).toBeUndefined();
        expect(source.byteSize).toBeUndefined();
      }
    }
  });

  it('inventories referenced binaries while allowing Task 8 to remove unreferenced Week 1 files', () => {
    const referencedMaterials = new Set(
      course.weeks.flatMap(({ materials }) =>
        materials.flatMap(({ href }) => href?.startsWith('/materials/') ? [href] : []),
      ),
    );

    for (const directory of contentDirectories) {
      for (const filename of readdirSync(directory)) {
        const content = readFileSync(`${directory}/${filename}`, 'utf8');
        for (const match of content.matchAll(/\/materials\/[^)'"\s>]+/g)) referencedMaterials.add(match[0]);
      }
    }

    for (const destination of referencedMaterials) expect(materialIds.has(destination)).toBe(true);
    expect(referencedMaterials.has('/materials/week-01-intro-to-tech-art.pdf')).toBe(false);
    expect(referencedMaterials.has('/materials/week-01-intro-to-tech-art.png')).toBe(false);
  });

  it('matches each mirrored destination to the checked-in file and byte size', () => {
    for (const { destination, byteSize, disposition } of materialSources) {
      if (disposition !== 'mirrored' || !destination) continue;

      const path = `${root}/public${destination}`;
      expect(existsSync(path)).toBe(true);
      expect(statSync(path).size).toBe(byteSize);
    }
  });
});
