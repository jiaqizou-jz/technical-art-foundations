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

  it('requires all 12 weeks', () => {
    const incomplete = {
      ...course,
      weeks: course.weeks.slice(0, 11),
    };

    expect(() => validateCourseData(incomplete)).toThrow(/12 weeks/i);
  });

  it('requires week numbers 1 through 12', () => {
    const invalid = {
      ...course,
      weeks: course.weeks.map((week) => week.number === 12 ? { ...week, number: 13 } : week),
    };

    expect(() => validateCourseData(invalid)).toThrow(/week number/i);
  });

  it('rejects an empty week topic', () => {
    const invalid = {
      ...course,
      weeks: course.weeks.map((week) => week.number === 1 ? { ...week, topic: ' ' } : week),
    };

    expect(() => validateCourseData(invalid)).toThrow(/empty topic/i);
  });

  it('rejects an invalid week date', () => {
    const invalid = {
      ...course,
      weeks: course.weeks.map((week) => week.number === 1 ? { ...week, date: '2026-02-30' } : week),
    };

    expect(() => validateCourseData(invalid)).toThrow(/invalid date/i);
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

  it('rejects published materials without links', () => {
    const invalid = {
      ...course,
      weeks: course.weeks.map((week) => week.number === 1
        ? { ...week, materials: [{ label: 'Slides', status: 'published' as const }] }
        : week),
    };

    expect(() => validateCourseData(invalid)).toThrow(/published material/i);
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
    expect(course.meta.meetingTime).toBe('Thursdays, 4:30–7:00 PM ET');
    expect(course.staff.every((member) => member.officeHours.length === 0)).toBe(true);
  });

  it('publishes the real Canvas modules link', () => {
    expect(course.meta.links).toContainEqual({
      label: 'Canvas',
      href: 'https://canvas.duke.edu/courses/87130/modules',
      availability: 'enrolled',
    });
  });

  it('keeps assignment metadata out of week and finals records', () => {
    for (const week of course.weeks) {
      expect(week).not.toHaveProperty('assignments');
      expect(week).not.toHaveProperty('dueDate');
      expect(week).not.toHaveProperty('dueTime');
      expect(week).not.toHaveProperty('hasDetail');
    }

    expect(course.finals).toEqual({
      date: '2026-12-10',
      topic: 'Final Project Presentations',
    });
  });

  it('separates grading categories from assignment entries', () => {
    expect(course.gradingCategories).toHaveLength(7);
    expect(course).not.toHaveProperty('assignments');
  });

  it('records the Canvas instructor biographies', () => {
    const anthony = course.staff.find(({ name }) => name === 'Anthony Monteagudo')!;
    const xicheng = course.staff.find(({ name }) => name === 'Xicheng Wang')!;

    expect(anthony.bio).toMatch(/GOLF\+/);
    expect(anthony.bio).toMatch(/Ubisoft/);
    expect(anthony.bio).toMatch(/Rainbow Six Siege/);
    expect(anthony.bio).toMatch(/Assassin's Creed Nexus VR/);
    expect(anthony.bio).toMatch(/FIEA/);
    expect(anthony.bio).toMatch(/University of Florida/);

    expect(xicheng.bio).toMatch(/PlayStation/);
    expect(xicheng.bio).toMatch(/Death Stranding 2/);
    expect(xicheng.bio).toMatch(/Tencent/);
    expect(xicheng.bio).toMatch(/NetEase/);
    expect(xicheng.bio).toMatch(/Clemson/);
    expect(xicheng.bio).toMatch(/Python/);
    expect(xicheng.bio).toMatch(/C\+\+/);
    expect(xicheng.bio).toMatch(/Maya/);
    expect(xicheng.bio).toMatch(/USD/);
    expect(xicheng.bio).toMatch(/HLSL/);
    expect(xicheng.bio).toMatch(/GLSL/);
  });

  it('classifies every course resource by destination kind', () => {
    expect(course.resources.every(({ kind }) => ['external', 'download', 'canvas'].includes(kind))).toBe(true);
  });
});
