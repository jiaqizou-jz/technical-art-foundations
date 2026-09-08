import { describe, expect, it } from 'vitest';
import { course } from '../src/data/course';
import { validateCourseData } from '../src/lib/course-validation';

describe('course data', () => {
  it('contains 12 uniquely numbered weeks with valid topics and dates', () => {
    expect(() => validateCourseData(course)).not.toThrow();
    expect(course.weeks).toHaveLength(12);
    expect(new Set(course.weeks.map((week) => week.number)).size).toBe(12);
  });

  it('rejects duplicate week numbers', () => {
    const duplicate = {
      ...course,
      weeks: [...course.weeks, { ...course.weeks[0] }],
    };

    expect(() => validateCourseData(duplicate)).toThrow(/duplicate week/i);
  });

  it('rejects links on unreleased materials', () => {
    const invalid = {
      ...course,
      weeks: course.weeks.map((week, index) =>
        index === 1
          ? {
              ...week,
              materials: [{ label: 'Slides', status: 'coming-soon' as const, href: '/not-real.pdf' }],
            }
          : week,
      ),
    };

    expect(() => validateCourseData(invalid)).toThrow(/unreleased material/i);
  });
});

