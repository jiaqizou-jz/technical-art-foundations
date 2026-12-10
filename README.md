# Technical Art Foundations

Duke GAMEDSGN 590, Fall 2026. The [public course wiki](https://jiaqizou-jz.github.io/technical-art-foundations/) lists the published Canvas modules, slides, assignments, and syllabus. The current edition uses the December 10, 2026 Canvas course export and the matching live module and assignment lists.

## Run the site

Use Node 24 and run:

```sh
npm ci
npm run dev
```

Run `npm run validate` before publishing. The suite checks the source, builds the site and its Pagefind search index, and verifies routes, course order, and slide links. Use `npm run build` followed by `npm run preview` to try search locally.

## Where to make changes

| Content | Source |
| --- | --- |
| Canvas module order, item links, slides, and assignment groups | [src/data/canvas-course.json](src/data/canvas-course.json) |
| Instructor deck downloads, source links, and searchable slide text | [src/data/slide-downloads.json](src/data/slide-downloads.json) and [src/content/slide-text](src/content/slide-text) |
| Weekly lecture takeaways, slide citations, and related weeks | [src/data/lecture-references.ts](src/data/lecture-references.ts) |
| Canvas overview, resource pages, course home, and syllabus text | [src/content/canvas-pages](src/content/canvas-pages) |
| Assignment titles, dates, points, instructions, and rubrics | [src/content/assignments](src/content/assignments) |
| Optional practice notes and the downloadable field notes | [src/content/weeks](src/content/weeks) |
| Public practice kits, curated references, and staff | [src/data/course.ts](src/data/course.ts) |
| Page layout and navigation | [src/pages](src/pages), [src/components](src/components), and [src/styles/global.css](src/styles/global.css) |

## Refresh from Canvas

1. Export the course and compare the export with the live published Modules and Assignments pages. Keep the export and audit files outside Git.
2. Update the module manifest and the corresponding pages and assignment files. Keep the original Canvas titles, ordering, deadlines, points, and rubric text. Remove layout chrome and preserve the original destination for each link. Keep existing wiki routes stable.
3. Only archive instructor decks with permission to publish. The Fall 2026 instructor slide files live in the [GitHub release](https://github.com/jiaqizou-jz/technical-art-foundations/releases/tag/fall-2026-instructor-slides). Keep the original source URL, byte count, and SHA-256 in the download manifest. Slide text uses original slide numbers and visible text only. Keep other presenters’ decks at their original Canvas or public links.
4. Run validation, then check Modules, Slides, and Assignments at desktop and phone widths. Verify the public site after GitHub Pages deploys.

GitHub Actions builds and deploys changes on `main`. The site uses the `/technical-art-foundations/` base path.
