/** The components a post may use, passed to <Content components={...} />. */
import A from "./A.astro";
import BlogCta from "./BlogCta.astro";
import Callout from "./Callout.astro";
import Checklist from "./Checklist.astro";
import Example from "./Example.astro";
import OpenCalls from "./OpenCalls.astro";
import Stat from "./Stat.astro";
import Table from "./Table.astro";

export const blogComponents = { OpenCalls, Stat, Callout, Example, Checklist, CTA: BlogCta, a: A, table: Table };
