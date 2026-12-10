import snapshot from './canvas-course.json';

export interface CanvasLink {
  title: string;
  url: string;
}

export interface CanvasItem extends CanvasLink {
  id: string;
  kind: 'Page' | 'Assignment' | 'Discussion' | 'Slides' | 'File' | 'Link' | 'Quiz';
  page?: string;
  assignment?: string;
}

export interface CanvasModule {
  slug: string;
  title: string;
  week?: number;
  items: CanvasItem[];
  slides: CanvasLink[];
}

interface CanvasPage extends CanvasLink {
  slug: string;
  module: string;
}

interface CanvasAssignmentGroup {
  id: string;
  title: string;
  weight: number;
  assignments: string[];
}

interface CanvasCourse {
  exportDate: string;
  modules: CanvasModule[];
  pages: CanvasPage[];
  assignmentGroups: CanvasAssignmentGroup[];
}

const htmlFiles = import.meta.glob<string>('../content/canvas-pages/*.html', {
  query: '?raw', import: 'default', eager: true,
});

const pageHtml = (slug: string) => {
  const html = htmlFiles[`../content/canvas-pages/${slug}.html`];
  if (!html?.trim()) throw new Error(`Missing Canvas content for ${slug}`);
  return html;
};

const manifest: CanvasCourse = snapshot as CanvasCourse;
export const canvas = {
  ...manifest,
  pages: manifest.pages.map((page) => ({ ...page, html: pageHtml(page.slug) })),
  homeHtml: pageHtml('course-home'),
  syllabusHtml: pageHtml('syllabus'),
};
export const canvasCourse = 'https://canvas.duke.edu/courses/87130';

export const modulePath = (module: CanvasModule) => module.week
  ? `/weeks/${String(module.week).padStart(2, '0')}/`
  : `/schedule/#${module.slug}`;

export const itemPath = (item: CanvasItem) =>
  item.assignment ? `/assignments/${item.assignment}/` : item.page ? `/canvas-pages/${item.page}/` : item.url;
