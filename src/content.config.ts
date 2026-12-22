import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Guides: src/content/guides/{en,es}/{id}.md. Paths and order live in src/data/guides.ts. */
const guides = defineCollection({
  loader: glob({ base: './src/content/guides', pattern: '{en,es}/*.md' }),
  schema: z.object({
    /** <title>, without the site name. */
    title: z.string().max(65),
    description: z.string().min(110).max(160),
    h1: z.string(),
    lede: z.string(),
    /** One line for cards. */
    blurb: z.string(),
    published: z.string().regex(/^\d{4}-\d\d-\d\d$/),
    updated: z.string().regex(/^\d{4}-\d\d-\d\d$/),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).min(4),
    sources: z.array(z.object({ name: z.string(), url: z.url() })).default([]),
  }),
});

export const collections = { guides };
