import type { CourseData } from '../types/course';

type AssignmentEntry = {
  data: {
    title: string;
    dueDate?: string;
  };
};

export function withBase(path: string, base = '/'): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const normalizedBase = base === '/' ? '' : `/${base.replace(/^\/+|\/+$/g, '')}`;
  const isPrefixed = path === normalizedBase
    || path.startsWith(`${normalizedBase}/`)
    || path.startsWith(`${normalizedBase}?`)
    || path.startsWith(`${normalizedBase}#`);
  if (!normalizedBase || isPrefixed) return path;
  return `${normalizedBase}${path}`;
}

export function formatCourseDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}

export function formatCourseTime(value: string): string {
  const [hours, minutes] = value.split(':').map(Number);
  const hour = hours % 12 || 12;
  return `${hour}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
}

export function formatAssignmentDue(data: AssignmentEntry['data'] & { dueTime?: string }): string {
  if (!data.dueDate || !data.dueTime) return 'No due date posted';
  return `Due ${formatCourseDate(data.dueDate)} at ${formatCourseTime(data.dueTime)} ET`;
}

export function groupWeeksByChapter(course: CourseData) {
  return course.chapters.map((chapter) => ({
    chapter,
    weeks: course.weeks.filter((week) => week.chapter === chapter.id),
  }));
}

export function sortAssignments<T extends AssignmentEntry>(assignments: T[]): T[] {
  return [...assignments].sort(({ data: first }, { data: second }) => {
    if (first.dueDate && second.dueDate) return first.dueDate.localeCompare(second.dueDate) || first.title.localeCompare(second.title);
    if (first.dueDate) return -1;
    if (second.dueDate) return 1;
    return first.title.localeCompare(second.title);
  });
}
