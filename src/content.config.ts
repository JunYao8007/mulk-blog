import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    cid: z.number(),
    title: z.string(),
    date: z.coerce.date(),
    views: z.number().default(0),
    slug: z.string().default(''),
  }),
});

export const collections = { posts };
