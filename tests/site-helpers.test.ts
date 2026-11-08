import { describe, expect, it } from 'vitest';
import { formatCourseDate, groupWeeksByChapter, sortAssignments, withBase } from '../src/lib/site';
import { course } from '../src/data/course';

describe('site helpers', () => {
  it('prefixes internal links with a GitHub Pages base path', () => {
    const base = '/technical-art-foundations/';

    expect(withBase('/schedule/', base)).toBe(
      '/technical-art-foundations/schedule/',
    );
    expect(withBase('/materials/week-05/slides.pdf', base)).toBe(
      '/technical-art-foundations/materials/week-05/slides.pdf',
    );
  });

  it('does not double-prefix internal links', () => {
    expect(withBase(
      '/technical-art-foundations/materials/week-05/slides.pdf',
      '/technical-art-foundations/',
    )).toBe('/technical-art-foundations/materials/week-05/slides.pdf');
  });

  it('leaves fragments and non-local links unchanged', () => {
    const base = '/technical-art-foundations/';
    const paths = [
      '#anchor',
      'mailto:instructor@example.com',
      'https://example.com/reference',
      '//cdn.example.com/diagram.png',
    ];

    for (const path of paths) expect(withBase(path, base)).toBe(path);
  });

  it('leaves local root paths unchanged for a root deployment', () => {
    expect(withBase('/schedule/', '/')).toBe('/schedule/');
    expect(withBase('/materials/week-05/slides.pdf', '/')).toBe(
      '/materials/week-05/slides.pdf',
    );
  });

  it('preserves query and hash suffixes', () => {
    const base = '/technical-art-foundations/';

    expect(withBase('/schedule/?view=compact#week-05', base)).toBe(
      '/technical-art-foundations/schedule/?view=compact#week-05',
    );
    expect(withBase(
      '/technical-art-foundations/materials/week-05/slides.pdf?download=1#page=3',
      base,
    )).toBe(
      '/technical-art-foundations/materials/week-05/slides.pdf?download=1#page=3',
    );
    expect(withBase('/technical-art-foundations?view=compact', base)).toBe(
      '/technical-art-foundations?view=compact',
    );
    expect(withBase('/technical-art-foundations#week-05', base)).toBe(
      '/technical-art-foundations#week-05',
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
