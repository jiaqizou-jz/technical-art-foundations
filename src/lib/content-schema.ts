import { z } from 'astro/zod';

// constants

const contentStatuses = ['available', 'partial', 'not-published'] as const;
const assignmentGroups = ['assignments', 'journals', 'midterm', 'rendering', 'final-project'] as const;
const assignmentPhases = ['midterm', 'rendering', 'final-project'] as const;
const answerKeyStatuses = ['included', 'not-available', 'not-applicable'] as const;

export const assignmentSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

// helpers

const isValidDate = (value: string) => {
  if (!isoDatePattern.test(value)) return false;

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const isCanvasCourseUrl = (value: string) => {
  if (!URL.canParse(value)) return false;

  const url = new URL(value);
  return url.origin === 'https://canvas.duke.edu' && url.pathname.startsWith('/courses/87130/');
};

// schemas

export const weekSchema = z.object({
  week: z.number().int().min(1).max(12),
  contentStatus: z.enum(contentStatuses),
  updatedAt: z.coerce.date(),
  summary: z.string().min(1),
});

export const assignmentSchema = z.object({
  title: z.string().min(1),
  group: z.enum(assignmentGroups),
  summary: z.string().min(1),
  published: z.boolean(),
  week: z.number().int().min(1).max(12).optional(),
  phase: z.enum(assignmentPhases).optional(),
  dueDate: z.string().refine(isValidDate).optional(),
  dueTime: z.string().regex(timePattern).optional(),
  timeZone: z.literal('America/New_York'),
  points: z.number().int().nonnegative(),
  canvasUrl: z.url().refine(isCanvasCourseUrl),
  answerKeyStatus: z.enum(answerKeyStatuses),
})
  .refine(
    ({ week, phase }) => (week === undefined) !== (phase === undefined),
    { message: 'Set exactly one of week or phase', path: ['week'] },
  )
  .refine(
    ({ group, phase }) => phase ? group === phase : group === 'assignments' || group === 'journals',
    { message: 'Phase must match group', path: ['phase'] },
  )
  .refine(
    ({ dueDate, dueTime }) => (dueDate === undefined) === (dueTime === undefined),
    { message: 'Set dueDate and dueTime together', path: ['dueDate'] },
  );

export type WeekData = z.infer<typeof weekSchema>;
export type AssignmentData = z.infer<typeof assignmentSchema>;
