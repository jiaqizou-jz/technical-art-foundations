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
      phase: 'midterm',
    })).toThrow();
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
