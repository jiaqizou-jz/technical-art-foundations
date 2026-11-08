import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  hasBaseBoundary,
  isInvalidInternalTarget,
  resolveBuildTarget,
} from '../scripts/build-targets.mjs';

const base = '/technical-art-foundations';
const dist = resolve('/tmp', 'technical-art-foundations-dist');

describe('build targets', () => {
  it('accepts base-root query and fragment links', () => {
    expect(hasBaseBoundary(`${base}?view=compact`, base)).toBe(true);
    expect(hasBaseBoundary(`${base}#week-05`, base)).toBe(true);
    expect(resolveBuildTarget(dist, `${base}?view=compact`, base)).toBe(
      resolve(dist, 'index.html'),
    );
    expect(resolveBuildTarget(dist, `${base}#week-05`, base)).toBe(
      resolve(dist, 'index.html'),
    );
  });

  it('resolves valid generated targets inside dist', () => {
    expect(resolveBuildTarget(
      dist,
      `${base}/materials/week-01/slides.pdf?download=1#page=3`,
      base,
    )).toBe(resolve(dist, 'materials/week-01/slides.pdf'));
    expect(hasBaseBoundary(`${base}-preview/`, base)).toBe(false);
  });

  it('does not classify protocol-relative targets as invalid internal paths', () => {
    expect(isInvalidInternalTarget('//cdn.example.com/diagram.png', base)).toBe(false);
    expect(isInvalidInternalTarget(`${base}/materials/slides.pdf`, base)).toBe(false);
    expect(isInvalidInternalTarget('/materials/slides.pdf', base)).toBe(true);
  });

  it('rejects dot path segments', () => {
    for (const target of [
      `${base}/../package.json`,
      `${base}/materials/./slides.pdf`,
      `${base}/materials\\..\\package.json`,
    ]) {
      expect(() => resolveBuildTarget(dist, target, base)).toThrow('unsafe path segment');
    }
  });
});
