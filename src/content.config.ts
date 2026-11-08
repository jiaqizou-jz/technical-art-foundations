import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { assignmentSchema, weekSchema } from './lib/content-schema';

const weeks = defineCollection({
  loader: glob({ base: './src/content/weeks', pattern: '**/*.{md,mdx}' }),
  schema: weekSchema,
});

const assignments = defineCollection({
  loader: glob({ base: './src/content/assignments', pattern: '**/*.{md,mdx}' }),
  schema: assignmentSchema,
});

export const collections = { weeks, assignments };

