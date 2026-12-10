import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { course } from '../../data/course';
import { withBase } from '../../lib/site';

export const GET: APIRoute = async ({ site, url }) => {
  const base = import.meta.env.BASE_URL;
  const absolute = (path: string) => new URL(withBase(path, base), site ?? url).href;
  const lessons = await getCollection('weeks');
  const chapters = course.weeks.map((week) => {
    const lesson = lessons.find(({ data }) => data.week === week.number);
    if (!lesson?.body) throw new Error(`Missing notes for Week ${week.number}`);

    const notes = lesson.body
      .trim()
      .replace(/^(#{2,5}) /gm, '$1# ')
      .replace(/\]\((\/(?!\/)[^\s)]+)\)/g, (_, path: string) => `](${absolute(path)})`);
    const materials = week.materials
      .filter(({ kind, status }) => kind === 'external' && status === 'published')
      .map(({ label, href }) => `- [${label}](${href})`);
    return [
      `## Week ${week.number} · ${week.topic}`,
      lesson.data.summary,
      notes,
      ...(materials.length > 0 ? ['### Public course materials', materials.join('\n')] : []),
    ].join('\n\n');
  });

  const text = [
    `# ${course.meta.title} · ${course.meta.term}`,
    `Save these weekly notes to revisit offline. Linked projects and original course files may require an internet connection. [Course reference](${absolute('/field-guide/')}).`,
    ...chapters,
  ].join('\n\n');
  return new Response(`${text}\n`, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
