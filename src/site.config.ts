/**
 * Site settings: the one file to edit for search, sharing, analytics and forms.
 * The site's address is not here. It is `site` in the Astro config.
 */

export interface SiteConfig {
  /** The site's name. Shown after each page title in search results and on share cards. */
  name: string;
  /** One or two sentences about the site. The search result and share card text for a page that has no description of its own. */
  description: string;
  /** The language of the content, such as "en" or "de". Set as `lang` on every page and as the share card's locale. */
  locale: string;
  /** The share card image for a page that has none of its own. A path under `public/`. */
  ogImage: string;
  /** The site's X (Twitter) account, such as "@acme". Credited on share cards there. Empty leaves it out. */
  twitterHandle: string;
  /** Full addresses of the site's social profiles. Listed in the structured data that search engines read. */
  social: string[];
  analytics: {
    /** A Google tag ID, such as "G-XXXXXXX". Empty means no Google Analytics script on the page. */
    googleTagId: string;
    /** The domain registered in Plausible, such as "acme.com". Empty means no Plausible script on the page. */
    plausibleDomain: string;
  };
  forms: {
    /** Where forms send their data: the form's `action`. Empty means forms have nowhere to send yet. */
    endpoint: string;
  };
}

export const siteConfig: SiteConfig = {
  name: "Laura",
  description: "Laura finds open calls, commissions, grants and residencies for digital-native, computational, AI, immersive, audiovisual and contemporary studio artists.",
  locale: "en",
  ogImage: "/og-default.png",
  twitterHandle: "",
  social: [],
  analytics: {
    googleTagId: "",
    plausibleDomain: "",
  },
  forms: {
    endpoint: "",
  },
};
