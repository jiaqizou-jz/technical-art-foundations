import { describe, expect, it } from 'vitest';
import { course } from '../src/data/course';
import { canvas } from '../src/data/canvas';
import { validateCourseData } from '../src/lib/course-validation';
import { withBase } from '../src/lib/site';

describe('course data', () => {
  it('contains 12 uniquely numbered weeks with valid topics and dates', () => {
    expect(() => validateCourseData(course)).not.toThrow();
    expect(course.weeks).toHaveLength(12);
    expect(new Set(course.weeks.map((week) => week.number)).size).toBe(12);
  });

  it('uses the Canvas module title for every weekly link', () => {
    for (const week of course.weeks) {
      const module = canvas.modules.find((entry) => entry.week === week.number);
      expect(module?.title).toBe(`Week ${week.number} - ${week.topic}`);
      expect(module?.slides.length).toBeGreaterThan(0);
    }
  });

  it('leaves Canvas and public material links outside the GitHub Pages base', () => {
    const directLinks = course.weeks.flatMap(({ materials }) => materials)
      .flatMap(({ href }) => href ?? [])
      .filter((href) => href.startsWith('https://'));

    expect(directLinks.length).toBeGreaterThan(0);
    for (const href of directLinks) {
      expect(withBase(href, '/technical-art-foundations/')).toBe(href);
    }
  });

  it('classifies published weekly materials by access kind', () => {
    for (const material of course.weeks.flatMap(({ materials }) => materials)) {
      if (material.status !== 'published') continue;

      const expectedKind = new URL(material.href!).hostname === 'canvas.duke.edu' ? 'canvas' : 'external';
      expect(material.kind).toBe(expectedKind);
    }
  });

  it('credits Ned on the original Week 8 rasterization deck', () => {
    expect(canvas.modules.find(({ week }) => week === 8)?.slides).toContainEqual(expect.objectContaining({
      title: expect.stringContaining('Ned'),
      url: 'https://canvas.duke.edu/courses/87130/files/5726674?wrap=1',
    }));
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

  it('rejects published materials without an access kind', () => {
    const invalid = {
      ...course,
      weeks: course.weeks.map((week) => week.number === 1
        ? {
            ...week,
            materials: [{
              label: 'Slides',
              status: 'published' as const,
              href: 'https://canvas.duke.edu/courses/87130/files/5370548?wrap=1',
            }],
          }
        : week),
    };

    expect(() => validateCourseData(invalid)).toThrow(/material kind/i);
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
      date: '2026-12-03',
      topic: 'Final Project Presentations',
    });
  });

  it('separates grading categories from assignment entries', () => {
    expect(canvas.assignmentGroups).toHaveLength(7);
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

  it('publishes the complete Canvas resource library with the correct access level', () => {
    const publicResources = new Map([
      ['Python Tutorial', 'https://docs.python.org/3/tutorial/introduction.html'],
      ['Python pathlib', 'https://docs.python.org/3/library/pathlib.html'],
      ['Python json', 'https://docs.python.org/3/library/json.html'],
      ['VS Code Python Environments', 'https://code.visualstudio.com/docs/python/environments'],
      ['Qt for Python Widgets', 'https://doc.qt.io/qtforpython-6/tutorials/basictutorial/widgets.html'],
      ['Maya Python Commands', 'https://help.autodesk.com/cloudhelp/2027/ENU/Maya-Tech-Docs/CommandsPython/index.html'],
      ['Unreal Engine Data Validation', 'https://dev.epicgames.com/documentation/en-us/unreal-engine/data-validation-in-unreal-engine'],
      ['Pixar Kitchen Set', 'https://openusd.org/release/dl_kitchen_set.html'],
      ['Animal Logic ALab', 'https://dpel.aswf.io/alab/'],
      ['NVIDIA sample content', 'https://docs.omniverse.nvidia.com/usd/latest/usd_content_samples/sample_content.html'],
      ['Intro to USD Workflow', 'https://youtube.com/playlist?list=PL8hZ6hQCGHMXRYjvQfv7wfcm5DoDnSNnL&si=qAlZaKv892JjDH-Y'],
      ['USD for Maya', 'https://help.autodesk.com/view/MAYAUL/2027/ENU/?guid=GUID-9E9D45F2-4DA9-497B-8D69-1573ED6B2BA8'],
      ['OpenUSD Inspecting and Authoring Properties', 'https://openusd.org/release/tut_inspect_and_author_props.html'],
      ['Week 7 repository', 'https://github.com/anthonymonteagudo/Week07-Unreal-Tooling'],
      ['unreal-qt', 'https://github.com/hannesdelbeke/unreal-qt'],
      ['Unreal Script Editor', 'https://github.com/leixingyu/unrealScriptEditor'],
      ['Ben Cloward', 'https://www.youtube.com/@BenCloward'],
      ['The Book of Shaders', 'https://thebookofshaders.com/'],
      ['Inigo Quilez', 'https://www.youtube.com/channel/UCdmAhiG8HQDlz8uyekw4ENw'],
      ['Catlike Coding', 'https://catlikecoding.com/unity/tutorials/'],
      ['ShaderToy', 'https://www.shadertoy.com/'],
      ['UE5 Materials Udemy', 'https://www.udemy.com/course/unreal-engin5-one-course-solution-for-material/'],
      ['Thomas Harle courses', 'https://www.udemy.com/user/thomas-harle-3/'],
      ['Gnomon UE5 Material System', 'https://www.thegnomonworkshop.com/workshops/unreal-engine-5-material-system-overview'],
      ['Tom Looman optimization talk', 'https://tomlooman.com/unreal-engine-optimization-talk/'],
      ['Epic Timing Insights 5.7', 'https://dev.epicgames.com/documentation/en-us/unreal-engine/timing-insights-in-unreal-engine-5?application_version=5.7'],
      ['Simon schreibt', 'https://simonschreibt.de/gat/tech-art-course/'],
      ['Week 10 repository', 'https://github.com/anthonymonteagudo/Week10-Profiling'],
      ['Tom Looman paid course', 'https://tomlooman.com/courses/unrealengine-optimization/'],
      ['Gnomon optimization', 'https://www.thegnomonworkshop.com/workshops/optimization-for-games-settings-materials-textures-commands'],
    ]);
    const canvasResources = new Map([
      ['usd_loader_starter.py', 'https://canvas.duke.edu/courses/87130/files/5493618?wrap=1'],
      ['ufe_cheatsheet.py', 'https://canvas.duke.edu/courses/87130/files/5493684?wrap=1'],
    ]);

    for (const [label, href] of publicResources) {
      expect(course.resources).toContainEqual(expect.objectContaining({
        label,
        href,
        kind: 'external',
        availability: 'public',
      }));
    }

    for (const [label, href] of canvasResources) {
      expect(course.resources).toContainEqual(expect.objectContaining({
        label,
        href,
        kind: 'canvas',
        availability: 'enrolled',
      }));
    }
  });

  it('keeps resource labels unique and descriptions nonempty', () => {
    expect(new Set(course.resources.map(({ label }) => label)).size).toBe(course.resources.length);
    expect(course.resources.every(({ description }) => description.trim().length > 0)).toBe(true);
  });
});
