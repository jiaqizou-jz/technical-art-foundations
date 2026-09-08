import { describe, expect, it } from 'vitest';
import { course } from '../src/data/course';
import { getCoursePhase } from '../src/lib/course-phase';

describe('getCoursePhase', () => {
  it('shows the course start before the first meeting', () => {
    expect(getCoursePhase('2026-08-30', course)).toMatchObject({
      kind: 'before-course',
      week: 1,
    });
  });

  it('keeps a week active until the next scheduled meeting', () => {
    expect(getCoursePhase('2026-09-08', course)).toMatchObject({
      kind: 'active',
      week: 1,
    });
  });

  it('advances on the next meeting date', () => {
    expect(getCoursePhase('2026-09-10', course)).toMatchObject({
      kind: 'active',
      week: 2,
    });
  });

  it('shows completion after final presentations', () => {
    expect(getCoursePhase('2026-12-11', course)).toMatchObject({
      kind: 'complete',
    });
  });
});
