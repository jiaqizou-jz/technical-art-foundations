# Technical Art Foundations Course Wiki

An English, static Astro course site for Fall 2026. It is designed for GitHub Pages and keeps public course information separate from Canvas-only material.

## Local development

```sh
npm install
npm run dev
```

The default project base path is `/technical-art-foundations`. Override it when needed:

```sh
BASE_PATH=/ npm run dev
```

## Update course information

- Edit `src/data/course.ts` for course metadata, schedule, deadlines, staff, office hours, assignments, and resources.
- Add a new weekly detail file in `src/content/weeks/` by copying `week-02.mdx` for a minimal release or `week-01.mdx` for a fully developed lesson.
- Set that week's `hasDetail` value to `true` and publish its material link in `src/data/course.ts`.
- Put public PDFs in `public/materials/` and public staff images in `public/images/`.
- Leave private URLs empty. The site will display `Available through Canvas` rather than inventing a link.
- Keep public policy summaries in `src/pages/policies.astro`; Canvas and the formal syllabus remain authoritative.
- Update `public/og-image.svg`, regenerate `public/og-image.png`, and keep `public/favicon.svg` in sync when the visual identity changes.

## Quality checks

```sh
npm test
npm run check
npm run build
```

## GitHub Pages

Create a repository named `technical-art-foundations`, push the project, then select **GitHub Actions** as the Pages source. The included workflow builds and deploys on pushes to `main`.

For a different repository name, set the `BASE_PATH` environment variable in the workflow or update the fallback in `astro.config.mjs`.
