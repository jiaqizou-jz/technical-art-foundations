import type { CourseData } from '../types/course';

export type CoursePhase =
  | { kind: 'before-course'; week: 1; label: string }
  | { kind: 'active'; week: number; label: string }
  | { kind: 'complete'; label: string };

export function getCoursePhase(today: string, course: CourseData): CoursePhase {
  const firstWeek = course.weeks[0];
  if (!firstWeek || today < firstWeek.date) {
    return { kind: 'before-course', week: 1, label: 'Course starts' };
  }

  if (today > course.meta.finalDate) {
    return { kind: 'complete', label: 'Course complete' };
  }

  const current = [...course.weeks].reverse().find((week) => week.date <= today) ?? firstWeek;
  return { kind: 'active', week: current.number, label: 'This week' };
}
