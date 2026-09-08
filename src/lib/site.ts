import type { CourseData } from '../types/course';

export function withBase(path: string, base = '/'): string {
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('mailto:')) return path;
  const normalizedBase = base === '/' ? '' : `/${base.replace(/^\/+|\/+$/g, '')}`;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}` || '/';
}

export function formatCourseDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}

export function groupWeeksByChapter(course: CourseData) {
  return course.chapters.map((chapter) => ({
    chapter,
    weeks: course.weeks.filter((week) => week.chapter === chapter.id),
  }));
}
