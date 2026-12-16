import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/writing', generateId: ({ entry }) => entry.replace(/^\d+-/, '').replace(/\.mdx?$/, '') }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.string().optional(),
    series: z.string().optional(),
    published: z.boolean().optional(),
    canonical_url: z.any().optional(),
  }),
});

export const collections = { writing };
