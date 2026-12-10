# Technical Art Foundations Course Wiki

A student-facing, static Astro wiki for Technical Art Foundations, Fall 2026. It collects the course schedule, weekly notes, assignments, labs, project briefs, resources, policies, and staff information in one public site.

The wiki presents course content in clean, maintainable pages. Canvas remains the destination for original course files and submissions.

## Local development

```sh
npm install
npm run dev
```

The default base path is `/technical-art-foundations`. To serve the site at the domain root instead:

```sh
BASE_PATH=/ npm run dev
```

Before publishing, run the complete validation suite:

```sh
npm run validate
```

This runs the tests, Astro checks, production build, and built-site verifier.

## Maintain the wiki

### Course data

Edit `src/data/course.ts` for course metadata, the schedule, week topics and materials, staff, office hours, and resource links.

Use absolute Canvas URLs for Canvas files and absolute public URLs for external resources. Do not copy Canvas downloads into the repository.

### Weekly pages

Weekly notes live in `src/content/weeks/week-01.mdx` through `week-12.mdx`.

- Set `contentStatus` to `available`, `partial`, or `not-published`.
- Update `updatedAt`, `summary`, and the Markdown body.
- Put primary slides, files, and videos in that week's `materials` list in `src/data/course.ts` so the page shows one canonical link.
- Link supporting public documentation from the MDX body when it helps the lesson.

The After the Course page groups the study paths and public downloads. Its offline Markdown notes are generated from the same weekly MDX and public material links during the site build. Update the weekly pages to revise both formats.

### Assignments, labs, and projects

Assignment pages are flat MDX files in `src/content/assignments/`. Copy a nearby entry, give it a lowercase hyphenated filename, and update its frontmatter and body.

- Use `week` for weekly work or `phase` for midterm, rendering, and final-project work.
- Set `published: true` only when the page is ready for students.
- Link `canvasUrl` to the assignment's page in this course.
- Put the student-facing prompt, requirements, evaluation guidance, and submission notes in the body.
- Keep file downloads and the actual submission flow in Canvas.
- Do not publish answer keys or answer content.

Published entries automatically appear in the assignment index, schedule, and related week or project sections. Unpublished entries do not receive a public route.

### Public-content boundary

Never commit grades, answer keys, student answers, student submissions, feedback, private comments, discussion replies, enrollment data, or other private course records. The repository does not synchronize with Canvas and has no database, authentication, upload, or runtime API layer.

Staff images and site artwork belong in `public/images/` and `public/`. Keep `public/og-image.svg`, `public/og-image.png`, and `public/favicon.svg` aligned when the visual identity changes.

## GitHub Pages

Pushes to `main` run `npm run validate` and deploy `dist/` through GitHub Actions. GitHub Pages must use **GitHub Actions** as its source.

The default production path is `/technical-art-foundations/`. For a different repository name, set `BASE_PATH` in the workflow or update the fallback in `astro.config.mjs`. Set `SITE_URL` when publishing under a custom domain.
