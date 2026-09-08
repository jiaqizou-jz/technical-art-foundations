import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const weeks = defineCollection({
  loader: glob({ base: './src/content/weeks', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    week: z.number().int().min(1).max(12),
    published: z.boolean(),
    updatedAt: z.coerce.date(),
    summary: z.string().min(1),
  }),
});

export const collections = { weeks };

