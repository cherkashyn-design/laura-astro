// @ts-check
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// Experimental Astro rebuild of the Laura landing (asklaura.work). Not deployed.
export default defineConfig({
  site: process.env.SITE_URL ?? "https://asklaura.work",
  devToolbar: { enabled: false },
  server: { port: 4620 },
  integrations: [sitemap(), mdx()],
});
