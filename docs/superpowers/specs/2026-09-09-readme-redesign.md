# Technical Art Foundations README Redesign

## Goal

Redesign the repository README so it works equally well as a public-facing introduction to the course wiki and as a practical maintenance manual for instructors and teaching assistants. The README should feel visually connected to the live course site while remaining clean, readable, and native to GitHub.

## Audience

The README serves two audiences with equal priority:

1. Course visitors who want to understand the class and open the public wiki.
2. Maintainers who need to update course information, publish weekly material, validate changes, and deploy the site.

The first screen favors the course identity. Maintenance information follows immediately after the course overview and page map.

## Visual Direction

Use the approved **Editorial Poster** direction.

- Lead with the existing `public/og-image.png` artwork as a wide, clickable course cover.
- Center the project title, short description, and primary links beneath the cover.
- Reuse the site's off-white, cyan, coral, orange, mint, and black visual language through the cover artwork and restrained badges.
- Use compact tables, callouts, disclosure sections, and a Mermaid workflow diagram to create visual hierarchy.
- Do not add decorative badges for data the repository does not currently expose, such as coverage, package version, or license.
- Do not add animation in the first version. GitHub README files do not support project-authored CSS or JavaScript, and a looping GIF would add weight and distraction without improving comprehension.
- Keep all essential information readable when GitHub does not render optional visual enhancements.

## Information Architecture

### 1. Hero

- Clickable course cover image linking to the deployed wiki.
- Project title and a one-sentence description.
- Small factual badges for Duke University, Fall 2026, Astro, and static deployment.
- Prominent links to the public course site, schedule, Canvas modules, and staff page.

### 2. Course at a Glance

A compact table containing:

- Course code and title.
- Term.
- Meeting time and location.
- Instruction mode.
- Public-site and Canvas boundary.

### 3. About the Course

Summarize the course purpose and its four content areas: introduction to technical art, tools and pipelines, shaders and rendering, and large-scale production.

### 4. Explore the Wiki

Map each public page to its purpose:

- Overview
- Schedule
- Topics
- Assignments
- Policies
- Resources
- Staff & Hours
- Published weekly lesson pages

Links should point to the deployed GitHub Pages URLs, including the repository base path. There is no `/weeks/` index route, so the README must link to Schedule for the complete weekly overview and may link directly only to week pages that are currently published.

### 5. Maintainer Guide

Begin with a clear statement that `src/data/course.ts` is the source of truth for structured course information and `src/content/weeks/` contains weekly lesson content.

Include the following subsections.

#### Local Development

Document the exact supported runtime from `package.json`: Node `^22.12.0 || ^24.0.0 || >=26.0.0` and npm `11.11.0`. Then document installation, development server startup, and base-path override:

```sh
npm install
npm run dev
BASE_PATH=/ npm run dev
```

#### Content Map

Provide a table mapping common tasks to files or directories, including:

- Course metadata, dates, deadlines, assignments, resources, and staff.
- Weekly MDX content.
- Public slides and documents.
- Public images.
- Policies.
- Social preview and favicon assets.
- Deployment workflow.

#### Common Maintenance Recipes

Provide short numbered procedures for:

1. Updating course metadata, schedule items, deadlines, staff, and office hours.
2. Publishing a new weekly lesson by copying an existing example (`week-02.mdx` for a minimal release or `week-01.mdx` for a developed lesson), renaming it, and updating all required frontmatter: `week`, `published`, `updatedAt`, and `summary`. Before setting `published: true`, require maintainers to replace every copied heading, lesson paragraph, assignment, date, and materials note with content for the new week. Explain that `published: true` creates the route, while the corresponding `hasDetail: true` record in `course.ts` exposes links to it from the schedule and week cards.
3. Publishing a material record by setting its `status`, `href`, and `type` in `course.ts`. A `published` material must have an `href`; unpublished material must not. Public files belong in `public/materials/` or `public/images/`. Flag the current implementation limitation that the week-detail slide CTA in `src/pages/weeks/[slug].astro` says `Download Week 1 slides`; maintainers must verify and generalize that label before using the component for later-week slide downloads.
4. Handling paths correctly. Root-relative asset paths stored in `course.ts` are passed through `withBase()` by Astro components and are safe under the GitHub Pages subpath. Do not paste those same root-relative paths directly into MDX. Prefer keeping course-material links in `course.ts`; when a direct MDX link is unavoidable, use a tested canonical deployed URL or explicitly resolve it through site code.
5. Keeping protected and unpublished material private. An href-less resource card displays `Available through Canvas`; unpublished weekly materials display `Coming soon`; Discord currently points maintainers and students to the individual usernames on the Staff page until an official server URL exists.

#### Project Structure

Use a collapsible `<details>` block containing a concise repository tree. Only include directories and files a maintainer is likely to touch.

### 6. Validation and Deployment

- Present `npm run validate` as the standard pre-push command.
- Explain that it runs tests, Astro checks, a production build, and the custom build verifier.
- Include a Mermaid flow diagram:

  `Edit content → Run validation → Push main → GitHub Actions → GitHub Pages`

- Explain that pushes to `main` trigger the included Pages workflow.
- Explain the current deployment defaults: Astro derives the repository base path in GitHub Actions and falls back to `/technical-art-foundations` locally, while `scripts/verify-build.mjs` currently hardcodes that same path.
- Warn that renaming the repository or moving to a custom domain requires updating or generalizing `scripts/verify-build.mjs` as well as wiring any desired `BASE_PATH` or `SITE_URL` environment variables into the workflow. The current workflow does not set those variables explicitly.
- Link to the Actions page so maintainers can inspect failed deployments.

### 7. Publishing Checklist

Provide a compact checklist for checking:

- Dates and deadlines.
- Public versus Canvas-only links.
- Internal navigation.
- Slides and images.
- Mobile layout and accessibility.
- Successful GitHub Actions deployment.

### 8. Course Team and Authority

List instructors and teaching assistants by name without duplicating personal contact details already maintained on the Staff page. State that Canvas and the formal syllabus remain authoritative for enrolled-student instructions, grading details, and protected course material.

## Link and Path Rules

- Use the canonical live URL `https://jiaqizou-jz.github.io/technical-art-foundations/` until a Duke domain is configured.
- Link Canvas to `https://canvas.duke.edu/courses/87130/modules`.
- Use absolute deployed URLs for README navigation because README links are resolved by GitHub, not by Astro.
- Use repository-relative paths for files shown inside the repository, such as `src/data/course.ts`.
- Do not add a Discord server link until an official server URL is provided.

## Accessibility and Maintainability

- Give the cover descriptive alternative text.
- Avoid color-only meaning in badges, tables, or diagrams.
- Keep headings sequential and descriptive.
- Keep commands copyable and avoid screenshots of code or instructions.
- Prefer one canonical instruction for each maintenance task to reduce drift.
- Keep the README self-contained but link to source files rather than duplicating large content records.
- Use separate `<p align="center">` blocks for centered hero elements. Do not nest Markdown casually inside raw HTML.
- Leave blank lines around fenced code and Mermaid blocks inside `<details>` elements so GitHub renders them correctly.

## Acceptance Criteria

- The README has a strong course-branded first screen on GitHub.
- The deployed course site, Schedule, Canvas, and Staff are reachable from the first section.
- A new maintainer can identify where to edit course data and weekly content without inspecting the full repository.
- The README includes repeatable procedures for adding a week and publishing public materials.
- The validation and deployment workflow is documented accurately against the current `package.json`, Astro configuration, and GitHub Actions workflow.
- All README links resolve correctly.
- The README renders cleanly in GitHub Markdown without custom CSS or JavaScript.
