/**
 * `/robots.txt`: lets every crawler read the whole site and points it at the sitemap.
 * The sitemap line needs `site` in the Astro config; without it the line is left out.
 */

import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  // PUBLIC_NOINDEX=1 (preview deploys): keep crawlers out so the copy never competes with asklaura.work.
  if (import.meta.env.PUBLIC_NOINDEX === "1") {
    return new Response("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  const lines = ["User-agent: *", "Allow: /"];
  if (site) {
    lines.push("", `Sitemap: ${new URL("sitemap-index.xml", site).href}`);
  }
  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
