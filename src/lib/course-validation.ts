import type { CourseData } from '../types/course';

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string) {
  if (!isoDate.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateCourseData(course: CourseData): void {
  const seen = new Set<number>();

  for (const week of course.weeks) {
    if (!Number.isInteger(week.number) || week.number < 1 || week.number > 12) {
      throw new Error(`Invalid week number: ${week.number}`);
    }
    if (seen.has(week.number)) throw new Error(`Duplicate week number: ${week.number}`);
    seen.add(week.number);

    if (!week.topic.trim()) throw new Error(`Week ${week.number} has an empty topic`);
    if (!isValidDate(week.date)) throw new Error(`Week ${week.number} has an invalid date`);

    for (const material of week.materials) {
      if (material.status !== 'published' && material.href) {
        throw new Error(`Unreleased material cannot include a link: ${material.label}`);
      }
      if (material.status === 'published' && !material.href) {
        throw new Error(`Published material requires a link: ${material.label}`);
      }
      if (material.status === 'published' && !material.kind) {
        throw new Error(`Published material requires a material kind: ${material.label}`);
      }
      if (material.status === 'published' && material.href && material.kind) {
        const expectedKind = new URL(material.href).hostname === 'canvas.duke.edu' ? 'canvas' : 'external';
        if (material.kind !== expectedKind) throw new Error(`Material kind does not match its link: ${material.label}`);
      }
    }
  }

  if (course.weeks.length !== 12) throw new Error('Course requires exactly 12 weeks');
}
