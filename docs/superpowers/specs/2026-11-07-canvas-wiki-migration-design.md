# Canvas-to-Wiki Course Content Migration

## Scope adjustment — 2026-11-08

The course site remains a simple static wiki, not a Canvas mirror. This section overrides any conflicting detail below:

- Course pages summarize student-facing Canvas content in maintainable English prose, including weekly notes, assignments, labs, and midterm and final project briefs.
- Slides, PDFs, PowerPoints, videos, ZIP archives, starter files, and submission surfaces link directly to Canvas or an existing public release.
- Do not download, convert, duplicate, or synchronize new Canvas binaries into `public/materials/`.
- Instructor-authored weekly text, assignment prompts, requirements, rubric text, and evaluation guidance may be rewritten as clean static pages for students.
- Do not publish answer keys, reference answers, student answers, submissions, grades, feedback, comments, discussion replies, or other private course records.
- Canvas remains the destination for original files and submission; do not reproduce Canvas HTML styling.
- No synchronization labels, database, API runtime, authentication, uploads, or background sync.

## Goal

Turn the existing public Astro site into a complete student-facing course wiki that contains the instructor-authored detail currently available in Duke Canvas. The wiki should support weekly learning, assignment preparation, resource discovery, answer review, and maintenance without requiring students to reconstruct the course from multiple Canvas screens.

The wiki remains a static GitHub Pages site. Canvas remains the submission system and the authoritative source for grades and student records.

## Publication Boundary

The user has explicitly approved public publication of instructor-authored Canvas content, including:

- lecture material and class downloads;
- complete assignment prompts;
- rubrics and point breakdowns;
- instructor answer keys;
- submission instructions;
- weekly overview text, learning objectives, setup instructions, labs, and activities;
- instructor-curated resource lists.

Do not copy or expose:

- student names or identifiers;
- student submissions or discussion posts;
- grades, feedback, or private comments;
- Canvas enrollment or analytics data;
- unpublished instructor-only template material unrelated to this course.

The site must not display a `Last synchronized from Canvas` label or any equivalent per-page synchronization notice.

## Content Strategy

Use a content-native migration rather than reproducing the Canvas interface. Each page should be rewritten as clean, accessible course documentation while preserving the instructional meaning and detail of the Canvas source.

- Preserve course terminology, required software versions, dates, points, and instructions.
- Remove Canvas interface text such as `Published`, `Previous`, `Next`, and duplicated download labels.
- Consolidate duplicated Canvas items when they refer to the same content.
- Keep direct quotations minimal; instructor-authored course instructions may be faithfully adapted into the wiki.
- Retain attribution for guest speakers and third-party resources.
- Keep public third-party resources as external links.
- Mirror course-authored files into the repository when file size and rights allow.
- For large binaries or files that should remain in Canvas, provide a clearly labeled Canvas download link and a complete description on the wiki.

## Information Architecture

### Weekly Lessons

Publish one complete page for each week at `/weeks/01/` through `/weeks/12/`.

Each populated page may contain:

1. Overview
2. Learning objectives
3. Before class
4. Topics
5. Slides and downloads
6. In-class activities
7. Labs
8. Assignments
9. Rubrics
10. Answer keys
11. Submission instructions
12. Additional resources

Sections should appear only when content exists. Week 6, Week 11, and Week 12 should display a concise `Not yet published` state until formal Canvas instructional content is available. The empty Canvas Final Project module does not create a placeholder route; confirmed final-project assignments appear in the Assignments section. Do not invent missing course material.

### Assignments

Retain `/assignments/` as the assignment overview and add detail routes at `/assignments/<slug>/`.

The index should group work according to the current Canvas organization:

- Assignments
- Discussions / journals
- Midterm Project
- Rendering Project
- Final Project

Each detail page should include:

- title and summary;
- associated week or course phase;
- due date and time;
- point value;
- complete prompt;
- requirements and deliverables;
- rubric or point breakdown;
- answer key or reference solution when one exists;
- submission instructions;
- a prominent `Submit in Canvas` link.

Canvas remains the only submission destination. The public site must not contain an upload form.

### Resources

Expand `/resources/` into the following student-facing collections:

- Python & Automation
- Maya & USD
- Unreal Tooling
- Shaders & Materials
- Profiling & Optimization
- Required and optional software
- Course platforms

Resource cards should include a short description and indicate whether the destination is a public external resource, a local course download, or a Canvas link.

Extend `ResourceLink` with an exact category union:

- `required-software`
- `optional-software`
- `python-automation`
- `maya-usd`
- `unreal-tooling`
- `shaders-materials`
- `profiling-optimization`
- `course-link`

Add `kind: 'external' | 'download' | 'canvas'`. Local downloads use base-path-aware site links; Canvas and public external resources remain absolute URLs.

### Staff

Update the existing Staff page with the fuller instructor biographies from Canvas while preserving the verified contact information already in the repository. Do not reproduce the incorrect Canvas mailto target attached to Xicheng Wang's displayed email.

## Current Canvas-to-Wiki Mapping

### Begin Here

- Migrate the full Anthony Monteagudo and Xicheng Wang biographies to Staff.
- Keep the course question discussion in Canvas; link to the Canvas course platform rather than copying student discussion content.
- Ignore unrelated Rutgers template links that remain unpublished.

### Week 1 — Technical Art Foundations

- Preserve the existing developed Week 1 page.
- Add the complete Lab 1 prompt, Journal Entry 1 prompt, rubric details, answer material, and Canvas submission links.
- Do not expose any existing student responses.

### Week 2 — Assets, Pipelines, and Validation

- Replace the outdated generic assignment summary with the current museum investigation workflow.
- Add the Museum Walkthrough material, Lab 2 prompt, `Create Your Own Museum Exhibit` assignment, rubrics, answer/reference material, dates, and points.
- Consolidate the duplicated `Museum Walkthrough Documents` module items.

### Week 3 — Python and Automation Fundamentals

- Migrate the complete Canvas overview, including environment setup, mayapy workflow, topics, Lab 3.1, Lab 3.2, assignment summary, and public documentation links.
- Add the full `Build a Small Python Tool` prompt and rubric.
- Mirror the course-authored lecture PDF when allowed.

### Week 4 — Editor Tool Development

- Add the `USD Utility Tool` assignment and submission details.
- Add a descriptive entry for the supplementary Maya/USD video.
- If the video exceeds practical GitHub repository limits, retain it as a Canvas download/stream link rather than committing the binary.

### Week 5 — Applied Math I

- Migrate the Canvas overview, learning objectives, activities, and `Predict → Change → Observe → Explain` method.
- Add the Week 5 slide deck and public Maya Math Visualizer repository.

### Week 6 — Applied Math II

- Keep the scheduled topic and presenter metadata.
- Display `Not yet published` because the Canvas module has no formal content.

### Week 7 — Python in Unreal & Tool Review

- Replace the outdated `Midterm Feedback, Reflection, and Catch-Up` title.
- Migrate the full Unreal Python setup, learning objectives, classroom activities, peer-review workflow, repositories, downloads, and additional resources.
- Add Midterm Project prompt, rubric, check-in details, answer/reference material, and submission links.

### Week 8 — Rendering & Shaders

- Replace the generic `Real-Time Rendering Pipeline` content with the current Canvas overview.
- Migrate the rendering and shader learning objectives, Unreal gallery setup, activities, investigation method, guest-session attribution, public repository, web classroom, and Shadertoy link.
- Include the main slide deck and guest rasterization slides with attribution.

### Week 9 — Advanced Shaders & Material Systems

- Update the topic title.
- Migrate the production material-system overview, Undead Labs guest attribution, learning objectives, workshop workflow, gallery repository, project download, and class resources.
- Add the full `Rendering Project: Original Shader` prompt, rubric, submission instructions, and relevant reference material.
- Merge the Canvas `Shaders & Materials Resources` page into the central Resources page and link to it from Week 9.

### Week 10 — Profiling, Performance & Optimization

- Migrate the complete profiling overview, setup, learning objectives, lab method, controlled-comparison guidance, repositories, and downloads.
- Merge the Canvas `Optimization Resources` page into the central Resources page and link to it from Week 10.
- Add `Journal Entry 3: Final Project Proposal` details and the Canvas submission link.

### Weeks 11–12 and Final Project

- Preserve the scheduled topics and current assignment dates from Canvas.
- Publish `Not yet published` instructional states for Weeks 11–12 until their Canvas modules contain formal lesson content.
- Add confirmed final-project checkpoint and submission detail pages under `/assignments/<entry-id>/` where prompts and rubrics exist.
- Do not create a standalone Final Project placeholder route solely because the Canvas module exists.

## Confirmed Live Course Corrections

Apply the following corrections from the current Canvas course:

- Meeting time: Thursdays, 4:30–7:00 PM.
- Week 3 assignment: `Build a Small Python Tool`, due September 30 at 11:59 PM, 5 points.
- Week 4 assignment: `USD Utility Tool`, due October 7 at 11:59 PM, 5 points.
- Journal Entry 2: `Midterm Proposal`, due October 7 at 11:59 PM, 10 points.
- Midterm Check-In: due October 14 at 11:59 PM, 0 points.
- Midterm Project: `Complete Tool with Feature Extension`, due October 21 at 11:59 PM, 100 points.
- Rendering Project: `Original Shader`, due November 4 at 11:59 PM, 5 points.
- Journal Entry 3: `Final Project Proposal`, due November 11 at 11:59 PM, 5 points.
- Final Project Checkpoint 1: `Scope Lock`, due November 18 at 11:59 PM, 10 points.
- Final Project Checkpoint 2: due November 24 at 11:59 PM, 10 points.
- Final Project Submission and Peer Review: due December 2 at 11:59 PM, 200 points.

The Canvas assignments list is authoritative for current names, dates, and points. Preserve the syllabus grading overview separately when it describes course-level weighting rather than individual Canvas points.

## Content Model

### Weekly MDX

Continue using `src/content/weeks/` for weekly pages. Create one entry for every week and build routes from all 12 entries. Replace the current route-filtering `published` boolean with a typed content state:

- `week`
- `contentStatus: 'available' | 'partial' | 'not-published'`
- `updatedAt`
- `summary`

`updatedAt` remains build metadata and must not be rendered as a Canvas synchronization label. `contentStatus` controls the page presentation; it does not suppress the route.

Remove `hasDetail` from `WeekRecord`. Because every week has a route, Schedule and Topics always link to the week page and display a content-state badge instead of hiding links.

Remove assignment names, `dueDate`, and `dueTime` from `WeekRecord`. Week pages query the assignment collection by `data.week` and sort matches by due date, making the assignment collection the only source for assignment title, date, time, points, and Canvas destination.

### Assignment MDX

Add an `assignments` content collection under `src/content/assignments/` using a flat `*.mdx` loader pattern. Use the filename-derived Astro `entry.id` as the route slug; do not duplicate a `slug` in frontmatter. Require URL-safe IDs matching `^[a-z0-9]+(?:-[a-z0-9]+)*$` so every entry fits the single-segment `/assignments/[slug]/` route.

Use the following typed frontmatter:

- `title`
- `group: 'assignments' | 'journals' | 'midterm' | 'rendering' | 'final-project'`
- `summary`
- `published`
- optional `week` as an integer from 1 through 12
- optional `phase: 'midterm' | 'rendering' | 'final-project'`
- optional `dueDate` as an ISO `YYYY-MM-DD` string
- optional `dueTime` as a 24-hour `HH:mm` string
- `timeZone: 'America/New_York'`
- `points` as a nonnegative integer
- `canvasUrl`
- `answerKeyStatus: 'included' | 'not-available' | 'not-applicable'`

Use Zod refinements that:

- require exactly one of `week` or `phase`;
- require phase-linked entries to use the matching group: `midterm` with `midterm`, `rendering` with `rendering`, and `final-project` with `final-project`;
- reject `phase` on `assignments` and `journals` group entries.
- require `dueDate` and `dueTime` to appear together; when both are absent, the UI renders `No due date posted`.
- require `canvasUrl` to use `https://canvas.duke.edu/courses/87130/`.

Week-linked entries appear on their week page; phase-linked entries appear in the corresponding project group. Assignment bodies contain the prompt, requirements, rubric, reference/answer content, and submission instructions. When `answerKeyStatus` is `included`, the body must contain an `Answer Key` or `Reference Solution` section.

### Structured Course Data

Keep `src/data/course.ts` as the source of truth for:

- course metadata;
- chapter metadata;
- the 12-week schedule;
- staff and contact information;
- week-level material links;
- global resource cards;
- course-level grading summaries.

Remove assignment-detail names and deadlines from week records once those details live in the assignment collection. Remove `assignments`, `dueDate`, and `dueTime` from `course.finals`; retain only the final-presentation date and topic. The Schedule finals row derives any related assignment titles and deadlines from final-project assignment entries, sorted by due date.

Rename the existing course-level `assignments` grading array to `gradingCategories` so it cannot be confused with assignment entries. Retain the syllabus grading overview and `finalProject` course-level phase summary separately from Canvas point values.

### Canvas Source Manifest

Add a typed `src/data/canvas-sources.ts` manifest. Each source record contains:

- `kind: 'week' | 'assignment' | 'resource' | 'material' | 'staff'`
- `canvasItemId` or a stable Canvas URL
- local `entryId` or week number
- `status: 'migrated' | 'linked' | 'duplicate' | 'not-published' | 'excluded-private'`
- optional `duplicateOf`

The manifest is the reproducible migration checklist. It prevents duplicate Canvas module items from becoming duplicate wiki pages and provides the source set for completeness tests.

### Materials

Use:

- `public/materials/week-XX/` for week-specific course files;
- `public/materials/assignments/` for assignment attachments and rubrics;
- `public/images/` for approved public images.

Add shared base-path-aware link and media components for local `href` and `src` values used inside MDX. Do not insert raw root-relative file or image URLs directly into MDX because the site is deployed under `/technical-art-foundations/`.

Use descriptive, lowercase, hyphenated filenames. Preserve the original extension. Avoid duplicate copies of the same file.

Create a migration inventory before copying binaries. For every candidate file, record source URL, ownership/attribution, destination, file type, byte size, and whether it will be mirrored or linked.

Use binary budgets that stay below GitHub's practical limits:

- do not commit any individual file larger than 50 MiB;
- keep the total contents of `public/materials/` at or below 500 MiB;
- fail the local material-size check when either limit is exceeded.

[GitHub's large-file guidance](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) warns for files above 50 MiB, blocks regular Git files above 100 MiB, and recommends repositories remain ideally below 1 GB. Files above the local 50 MiB budget, including large video and project archives, remain on Canvas or an existing public release host with complete wiki descriptions and clearly labeled links.

## Page Rendering Changes

- Generalize the week-detail materials panel so link labels come from material data instead of the hardcoded `Download Week 1 slides` text.
- Support multiple material links per week.
- Render answer keys and rubrics as normal accessible sections; do not hide them behind authentication or client-side state.
- Add previous/next week navigation based on the schedule.
- Add assignment cards to weekly pages and week backlinks to assignment detail pages.
- Retain the current desktop sidebar and mobile navigation.
- Do not add search, authentication, a database, or file uploads.

## Source Handling

- Canvas is read-only during migration.
- Remove Canvas administrative interface text from copied content.
- Preserve authoritative dates, points, required software versions, and tool names.
- Use the displayed instructor-authored content, not student submissions or gradebook data.
- Attribute guest speakers and guest slide decks.
- Keep third-party links external and do not rehost third-party paid material.
- Where Canvas contains an incorrect hyperlink but correct visible text, use verified repository data or the correct destination rather than reproducing the faulty hyperlink.
- Before committing any downloaded binary, inspect its visible content, embedded metadata, filenames, and archive members for student information. Strip unneeded author metadata where practical without altering the instructional material.
- Add `privacy-denylist.local.txt` to `.gitignore`. A maintainer may populate it locally with known student names or identifiers for a pre-publication scan; the denylist itself must never be committed.
- Treat automated privacy scanning as a guardrail, not proof. The final publication checklist requires a human review of every newly mirrored PDF, Office document, archive, image, and video.

## Verification

Replace stale assertions in the existing tests and `scripts/verify-build.mjs`; do not merely append new tests. The current suite expects the obsolete 4:00 PM time, Week 2 pending-material text, only Weeks 1–2, and the old assignment shape.

Automated validation must check:

- 12 unique week numbers and routes;
- every week uses one valid `contentStatus`, and `not-published` pages render their route and state;
- every published assignment has a unique filename-derived `entry.id` and detail route;
- each assignment has exactly one of `week` or `phase`;
- assignment due dates are valid and points are nonnegative;
- Canvas submission URLs use the expected course domain and course ID;
- every Canvas source manifest entry has a valid status and every migrated local entry maps back to a source record;
- every local material link resolves in the built output;
- every local MDX image and media reference resolves under the GitHub Pages base path;
- no week sidebar contains a hardcoded Week 1 material label;
- schedule links, assignment backlinks, previous/next navigation, and resource links build under the GitHub Pages base path;
- no tracked source or built HTML matches a locally supplied privacy denylist;
- no rendered page contains `Last synchronized from Canvas`, and `updatedAt` is never rendered as a synchronization label;
- no tracked material exceeds 50 MiB and total `public/materials/` size does not exceed 500 MiB;
- headings remain sequential and links have accessible names.

The privacy scanner must not reject legitimate public point values, grading-category percentages, or the word `grade`. Binary and roster-based privacy review remains a manual release gate.

Keyboard navigation, focus visibility, color contrast, responsive layout, and reduced-motion behavior remain manual browser checks unless the implementation explicitly adds and configures Playwright plus axe. Do not claim those checks are automated without that tooling.

Run:

```sh
npm test
npm run check
npm run build
npm run verify:build
```

Perform a final browser check of Overview, Schedule, Assignments, Resources, Staff, Weeks 1, 3, 7, 8, 9, 10, one assignment detail page, one answer-key section, one `Not yet published` page, and the 404 page at desktop and mobile widths. Run the pre-publication binary/privacy audit before push.

## Acceptance Criteria

- Students can follow the course week by week without reconstructing content from the Canvas module list.
- All available instructor-authored weekly overview detail is represented in the wiki.
- Full prompts, rubrics, answer/reference material, and submission instructions are available for migrated assignments.
- Canvas remains the submission and grading destination.
- Current Canvas topics, dates, points, software versions, and resource links replace stale wiki data.
- Week 6, Week 11, and Week 12 do not invent instructional content; the Final Project area contains only confirmed Canvas assignment material.
- Public downloads and local links work under the GitHub Pages repository base path.
- No student submission, identity, private grade, feedback, or private discussion content is published. Public assignment points and grading-category percentages remain visible.
- The site remains fully static, accessible, responsive, and maintainable through typed data plus MDX.
