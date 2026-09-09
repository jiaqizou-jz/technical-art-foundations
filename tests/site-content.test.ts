import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');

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

  it('includes share and favicon assets', async () => {
    await expect(access(resolve(root, 'public/favicon.svg'))).resolves.toBeUndefined();
    await expect(access(resolve(root, 'public/og-image.png'))).resolves.toBeUndefined();
  });
});
