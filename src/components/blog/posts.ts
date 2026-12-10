import { getCollection, type CollectionEntry } from "astro:content";

/** Blog posts from the content collection: drafts, sorting, tags, related posts and addresses (ported from the Laura app's src/lib/blog). */

export type Post = CollectionEntry<"blog">;
export type Tag = { slug: string; label: string; count: number };

export const BLOG_PATH = "/blog";
export const BLOG_TITLE = "Guides for artists who apply";
export const BLOG_DESCRIPTION = "How open calls, residencies, grants and prizes work, and how to send a better application. From Laura, the studio manager for artists.";

export const postPath = (slug: string) => `${BLOG_PATH}/${slug}`;
export const tagPath = (slug: string) => `${BLOG_PATH}/tag/${slug}`;

/** "Fees: who pays?" → "fees-who-pays". */
export function slugify(text: string): string {
  const slug = text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/, "");
  return slug || "section";
}

/** Published posts (drafts left out), newest first; the same day by title. */
export async function publishedPosts(): Promise<Post[]> {
  const posts = await getCollection("blog", (p) => !p.data.draft);
  return posts.sort((a, b) => (a.data.date === b.data.date ? a.data.title.localeCompare(b.data.title) : a.data.date < b.data.date ? 1 : -1));
}

/** A tag as shown: "digital-art" → "Digital art", "cv" → "CV". */
export function tagLabel(raw: string): string {
  const text = raw.replace(/-/g, " ").trim();
  if (/^(cv|ai|ux|xr)$/i.test(text)) return text.toUpperCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Tags of published posts, most used first, with the label as first written. */
export function allTags(posts: Post[]): Tag[] {
  const tags = new Map<string, Tag>();
  for (const post of posts) {
    for (const label of post.data.tags) {
      const slug = slugify(label);
      const tag = tags.get(slug) ?? { slug, label: tagLabel(label), count: 0 };
      tag.count++;
      tags.set(slug, tag);
    }
  }
  return [...tags.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function postsWithTag(posts: Post[], tagSlug: string): Post[] {
  return posts.filter((p) => p.data.tags.some((t) => slugify(t) === tagSlug));
}

/** Up to `limit` other posts that share a tag: most shared tags first, then newest. */
export function relatedPosts(post: Post, posts: Post[], limit = 3): Post[] {
  const mine = new Set(post.data.tags.map(slugify));
  return posts
    .filter((p) => p.id !== post.id)
    .map((p) => ({ p, shared: p.data.tags.filter((t) => mine.has(slugify(t))).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, limit)
    .map((x) => x.p);
}

/** Whole minutes at 230 words a minute, at least 1. Counts prose and the text written in component props. */
export function readingTime(body = ""): number {
  const words = body.replace(/^import .*$/gm, "").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w) && !/^[a-z]+=\{?$/i.test(w)).length;
  return Math.max(1, Math.ceil(words / 230));
}

/** The author already placed a <CTA /> in the body, so the page adds none at the end. */
export const hasCta = (body = "") => /<CTA\b/.test(body);

/** "6 December 2026". */
export function longDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Where the "Check if you can apply" box goes, tagged with the post. */
// The app sends readers to its eligibility checker; this static copy has none, so the CTA starts a studio.
export const ctaHref = (_slug: string) => "/sign-up";

const TYPE_SLUGS: Record<string, string> = {
  residency: "residencies", grant: "grants", prize: "prizes", commission: "commissions", fellowship: "fellowships", festival: "festival-calls", "open-call": "calls",
};
const MEDIUM_SLUGS: Record<string, string> = {
  textile: "textile-art", digital: "digital-art", generative: "generative-art", ai: "ai-art", xr: "xr-vr", graphic: "graphic-design",
  ux: "ux-design", product: "product-design", spatial: "architecture", "sound-residency": "sound-residencies", "av-festival": "av-festivals",
};

/** The Open Calls list an <OpenCalls type medium /> block points to: the medium page, else the type page, else the hub. */
export function openCallsListPath({ type, medium }: { type?: string; medium?: string }): string {
  if (medium) return `/open-calls/for/${MEDIUM_SLUGS[medium] ?? medium}`;
  if (type) {
    const slug = TYPE_SLUGS[type] ?? (Object.values(TYPE_SLUGS).includes(type) ? type : null);
    if (slug) return `/open-calls/${slug}`;
  }
  return "/open-calls";
}
