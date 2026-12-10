import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** A YYYY-MM-DD day, written quoted or bare in the frontmatter (YAML reads a bare one as a Date). */
const day = z.union([z.string(), z.date()]).transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)).pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));

/** Blog posts (src/content/blog/<slug>.mdx), same frontmatter as the Laura app's content/blog. */
const blog = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: new URL("./content/blog/", import.meta.url) }),
  schema: z.object({
    title: z.string().max(120),
    description: z.string().max(160),
    date: day,
    updated: day.optional(),
    author: z.string().default("Laura"),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
