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

  it('matches the confirmed Fall 2026 staff roster and contact details', () => {
    expect(course.staff.map(({ name, role, email, discord }) => ({ name, role, email, discord }))).toEqual([
      {
        name: 'Anthony Monteagudo',
        role: 'Adjunct Professor · Technical Art',
        email: 'anthony.monteagudo@duke.edu',
        discord: 'anthonymonte',
      },
      {
        name: 'Xicheng Wang',
        role: 'Co-Instructor',
        email: 'xicheng.wang@duke.edu',
        discord: 'cheng0027',
      },
      {
        name: 'Zoey Liu',
        role: 'Teaching Assistant',
        email: 'ziyu.liu@duke.edu',
        discord: 'zoeyliu_',
      },
      {
        name: 'Jiaqi Zou',
        role: 'Teaching Assistant',
        email: 'jiaqi.zou@duke.edu',
        discord: 'zzzzzzz2558',
      },
    ]);
  });

  it('uses the syllabus meeting time and marks office hours as pending', () => {
    expect(course.meta.meetingTime).toBe('Thursdays, 4:00–7:00 PM ET');
    expect(course.staff.every((member) => member.officeHours.length === 0)).toBe(true);
  });

  it('publishes the real Canvas modules link', () => {
    expect(course.meta.links).toContainEqual({
      label: 'Canvas',
      href: 'https://canvas.duke.edu/courses/87130/modules',
      availability: 'enrolled',
    });
  });

  it('publishes Week 2 and records assignment deadlines from the syllabus rule', () => {
    const weekTwo = course.weeks[1] as typeof course.weeks[number] & { dueDate?: string; dueTime?: string };
    expect(weekTwo.hasDetail).toBe(true);
    expect(weekTwo.dueDate).toBe('2026-09-16');
    expect(weekTwo.dueTime).toBe('11:59 PM ET');

    const assignmentWeeks = course.weeks.filter((week) => week.assignments.length > 0) as Array<
      typeof course.weeks[number] & { dueDate?: string; dueTime?: string }
    >;
    expect(assignmentWeeks.every((week) => week.dueDate && week.dueTime)).toBe(true);
  });

  it('rejects an assignment week without a deadline', () => {
    const invalid = {
      ...course,
      weeks: course.weeks.map((week, index) => index === 0 ? { ...week, dueDate: undefined } : week),
    };

    expect(() => validateCourseData(invalid)).toThrow(/deadline/i);
  });
});
