/**
 * `/llms.txt`: the site's name, its description and a link to every page, for language models.
 * The pages are the `.astro`, `.md` and `.mdx` files under `src/pages/`. Links are absolute when `site` is set
 * in the Astro config.
 */

import type { APIRoute } from "astro";
import { siteConfig } from "../site.config";

/** The page files under `src/pages/`. Only the paths are read; no page is loaded. */
const pageFiles = Object.keys(import.meta.glob(["./**/*.astro", "./**/*.md", "./**/*.mdx"]));

/** The route a page file answers at, or `undefined` for a file that is not a listed page. */
function routeOf(file: string): string | undefined {
  const segments = file.replace(/^\.\//u, "").replace(/\.(?:astro|mdx?)$/u, "").split("/");
  if (segments.some((segment) => segment.startsWith("_") || segment.includes("["))) {
    return undefined;
  }
  if (segments.at(-1) === "index") {
    segments.pop();
  }
  const path = segments.join("/");
  if (path === "404") {
    return undefined;
  }
  return path === "" ? "/" : `/${path}/`;
}

export const GET: APIRoute = ({ site }) => {
  const routes = pageFiles
    .map(routeOf)
    .filter((route) => route !== undefined)
    .sort();
  const links = routes.map((route) => {
    const href = site ? new URL(route, site).href : route;
    return `- [${route}](${href})`;
  });
  // An empty description leaves its line out rather than writing a bare ">".
  const summary = siteConfig.description === "" ? [] : ["", `> ${siteConfig.description}`];
  const body = [`# ${siteConfig.name}`, ...summary, "", "## Pages", "", ...links].join("\n");
  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
