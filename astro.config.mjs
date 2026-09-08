import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'technical-art-foundations';
const owner = process.env.GITHUB_REPOSITORY_OWNER ?? 'course-team';

export default defineConfig({
  site: process.env.SITE_URL ?? `https://${owner}.github.io`,
  base: process.env.BASE_PATH ?? `/${repository}`,
  trailingSlash: 'always',
  integrations: [mdx()],
});

