import { describe, expect, it } from 'vitest';
import { assignmentSchema, assignmentSlugPattern, weekSchema } from '../src/lib/content-schema';

const validAssignment = {
  title: 'Build a Small Python Tool',
  group: 'assignments' as const,
  summary: 'Build and document a small artist-facing tool.',
  published: true,
  week: 3,
  dueDate: '2026-10-01',
  dueTime: '23:59',
  timeZone: 'America/New_York' as const,
  points: 5,
  canvasUrl: 'https://canvas.duke.edu/courses/87130/assignments/406985',
  answerKeyStatus: 'not-available' as const,
};

describe('week schema', () => {
  it('accepts week metadata', () => {
    expect(weekSchema.parse({
      week: 1,
      contentStatus: 'available',
      updatedAt: '2026-09-03',
      summary: 'Course introduction',
    })).toBeTruthy();
  });

  it.each([0, 13, 1.5])('rejects invalid week number %s', (week) => {
    expect(() => weekSchema.parse({
      week,
      contentStatus: 'available',
      updatedAt: '2026-09-03',
      summary: 'Course introduction',
    })).toThrow();
  });

  it('rejects an invalid content status', () => {
    expect(() => weekSchema.parse({
      week: 1,
      contentStatus: 'published',
      updatedAt: '2026-09-03',
      summary: 'Course introduction',
    })).toThrow();
  });

  it('rejects an invalid update date', () => {
    expect(() => weekSchema.parse({
      week: 1,
      contentStatus: 'available',
      updatedAt: 'not-a-date',
      summary: 'Course introduction',
    })).toThrow();
  });

  it('rejects an empty summary', () => {
    expect(() => weekSchema.parse({
      week: 1,
      contentStatus: 'available',
      updatedAt: '2026-09-03',
      summary: '',
    })).toThrow();
  });
});

describe('assignment slug pattern', () => {
  it.each([
    'lab-1-think-like-a-technical-artist',
    'midterm',
    'week-03-tool',
  ])('accepts %s', (slug) => {
    expect(assignmentSlugPattern.test(slug)).toBe(true);
  });

  it.each([
    'Lab-1',
    'lab_1',
    '-lab-1',
    'lab-1-',
    'lab--1',
  ])('rejects %s', (slug) => {
    expect(assignmentSlugPattern.test(slug)).toBe(false);
  });
});

describe('assignment schema', () => {
  it.each([
    ['title', ''],
    ['summary', ''],
    ['published', 'yes'],
  ])('rejects invalid %s', (field, value) => {
    expect(() => assignmentSchema.parse({
      ...validAssignment,
      [field]: value,
    })).toThrow();
  });

  it.each([0, 13, 1.5])('rejects invalid week number %s', (week) => {
    expect(() => assignmentSchema.parse({ ...validAssignment, week })).toThrow();
  });

  it('rejects an invalid assignment group', () => {
    expect(() => assignmentSchema.parse({
      ...validAssignment,
      group: 'project',
    })).toThrow();
  });

  it('rejects an invalid assignment phase', () => {
    expect(() => assignmentSchema.parse({
      ...validAssignment,
      group: 'midterm',
      week: undefined,
      phase: 'project',
    })).toThrow();
  });

  it('rejects an invalid answer-key status', () => {
    expect(() => assignmentSchema.parse({
      ...validAssignment,
      answerKeyStatus: 'missing',
    })).toThrow();
  });

  it('rejects a phase on a general assignment', () => {
    expect(() => assignmentSchema.parse({
      ...validAssignment,
      week: undefined,
      phase: 'midterm',
    })).toThrow();
  });

  it('requires exactly one of week or phase', () => {
    expect(() => assignmentSchema.parse({
      ...validAssignment,
      week: undefined,
    })).toThrow();

    expect(() => assignmentSchema.parse({
      ...validAssignment,
      group: 'midterm',
      phase: 'midterm',
    })).toThrow();
  });

  it.each([
    {
      name: 'assignment ownership',
      data: { ...validAssignment, group: 'midterm', phase: 'midterm' },
      message: 'Set exactly one of week or phase',
      path: ['week'],
    },
    {
      name: 'phase group',
      data: { ...validAssignment, group: 'rendering', week: undefined, phase: 'midterm' },
      message: 'Phase must match group',
      path: ['phase'],
    },
    {
      name: 'due fields',
      data: { ...validAssignment, dueTime: undefined },
      message: 'Set dueDate and dueTime together',
      path: ['dueDate'],
    },
  ])('reports the $name error', ({ data, message, path }) => {
    const result = assignmentSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.issues).toContainEqual(expect.objectContaining({ message, path }));
  });

  it('requires phase and group to agree', () => {
    expect(assignmentSchema.parse({
      ...validAssignment,
      group: 'midterm',
      week: undefined,
      phase: 'midterm',
    })).toBeTruthy();

    expect(() => assignmentSchema.parse({
      ...validAssignment,
      group: 'rendering',
      week: undefined,
      phase: 'midterm',
    })).toThrow();

    expect(() => assignmentSchema.parse({
      ...validAssignment,
      group: 'midterm',
    })).toThrow();
  });

  it('requires due date and time together', () => {
    expect(() => assignmentSchema.parse({
      ...validAssignment,
      dueTime: undefined,
    })).toThrow();

    expect(() => assignmentSchema.parse({
      ...validAssignment,
      dueDate: undefined,
    })).toThrow();
  });

  it('accepts assignments without a posted due date', () => {
    expect(assignmentSchema.parse({
      ...validAssignment,
      dueDate: undefined,
      dueTime: undefined,
    })).toBeTruthy();
  });

  it.each(['2026/10/01', '2026-02-30'])('rejects invalid ISO date %s', (dueDate) => {
    expect(() => assignmentSchema.parse({ ...validAssignment, dueDate })).toThrow();
  });

  it.each(['11:59 PM', '24:00', '9:30'])('rejects invalid 24-hour time %s', (dueTime) => {
    expect(() => assignmentSchema.parse({ ...validAssignment, dueTime })).toThrow();
  });

  it.each([-1, 1.5])('rejects invalid points %s', (points) => {
    expect(() => assignmentSchema.parse({ ...validAssignment, points })).toThrow();
  });

  it('requires the New York time zone', () => {
    expect(() => assignmentSchema.parse({
      ...validAssignment,
      timeZone: 'UTC',
    })).toThrow();
  });

  it.each([
    'http://canvas.duke.edu/courses/87130/assignments/406985',
    'https://example.com/courses/87130/assignments/406985',
    'https://canvas.duke.edu:444/courses/87130/assignments/406985',
    'https://canvas.duke.edu/courses/99999/assignments/406985',
    'https://canvas.duke.edu/courses/87130',
    'https://canvas.duke.edu/courses/87130/../99999/assignments/406985',
  ])('rejects Canvas URL %s', (canvasUrl) => {
    expect(() => assignmentSchema.parse({ ...validAssignment, canvasUrl })).toThrow();
  });
});
