import { describe, expect, it } from 'vitest';
import { formatCourseDate, groupWeeksByChapter, sortAssignments, withBase } from '../src/lib/site';
import { course } from '../src/data/course';

describe('site helpers', () => {
  it('prefixes internal links with a GitHub Pages base path', () => {
    expect(withBase('/schedule/', '/technical-art-foundations')).toBe(
      '/technical-art-foundations/schedule/',
    );
  });

  it('leaves external links unchanged', () => {
    expect(withBase('https://example.com', '/technical-art-foundations')).toBe(
      'https://example.com',
    );
  });

  it('formats course dates without timezone drift', () => {
    expect(formatCourseDate('2026-09-03')).toBe('Sep 3');
  });

  it('groups every week under its chapter in schedule order', () => {
    const grouped = groupWeeksByChapter(course);
    expect(grouped.map((group) => group.chapter.id)).toEqual([
      'introduction',
      'tools-pipeline',
      'rendering',
      'production',
    ]);
    expect(grouped.flatMap((group) => group.weeks)).toHaveLength(12);
  });

  it('sorts dated assignments first and undated assignments alphabetically last', () => {
    const assignments = [
      { data: { title: 'Zulu undated' } },
      { data: { title: 'Beta same date', dueDate: '2026-09-10' } },
      { data: { title: 'Later dated', dueDate: '2026-09-17' } },
      { data: { title: 'Alpha undated' } },
      { data: { title: 'Alpha same date', dueDate: '2026-09-10' } },
    ];

    expect(sortAssignments(assignments).map(({ data }) => data.title)).toEqual([
      'Alpha same date',
      'Beta same date',
      'Later dated',
      'Alpha undated',
      'Zulu undated',
    ]);
  });
});
