# Laura landing — Astro rebuild (experiment)

An alternative build of the Laura landing (asklaura.work/welcome) on Astro, made to try much stronger motion.
Nothing here is deployed; the real site stays in the `orkhanart/laura` repo.

Source of truth for copy and look: the Next.js landing in `Laura/.claude/worktrees/landing-improve-acc517`
(`src/components/laura/*`). `src/styles/laura.css` and `src/data/content.ts` are copied from there unchanged
(pricing copy was appended to `content.ts`); `public/laura/` holds the same drawings.

## Run

```sh
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
npm install
npm run dev      # http://localhost:4620
npm run build
```

`/?reduce` previews the reduced-motion version without changing the OS setting.

## Where things are

- `src/pages/index.astro` — the page, section by section.
- `src/components/` — `Nav`, `Hero` (with the two bands), `Jobs`, `Tour` + `HowArt` (How it works), `Audience`,
  `Calls`, `Features`, `Quote`, `Pricing`, `Faq`, `Footer`; `Heading`, `Cta`, `LineIcon` are shared.
- `src/scripts/motion.ts` — all motion (GSAP + ScrollTrigger + SplitText, Lenis smooth scroll).
- `src/scripts/ui.ts` — burger menu, FAQ chat, pricing comparison (no libraries).
- `src/styles/laura.css` — the landing's own CSS, as is. `src/styles/motion.css` — only what the new motion adds.

## Motion

One vocabulary: expo/power3 ease-out, no bounce.

- **Hero:** letters rise out of a mask; Laura is revealed bottom-up with a clip; pills arrive from a blur; bands
  slide in. On scroll the headline drifts back and shrinks a little while Laura comes forward. The pills follow
  only the mouse, never the scroll.
- **Bands and tickers:** flat as on the live landing, stacked (blue on top); they drift, speed up and reverse with
  the scroll, lean slightly with its speed and straighten when it stops.
- **Headings:** every H2 rises line by line out of a mask. No 3D tilts anywhere, and no kickers above headings.
- **Three jobs:** text on top, the drawing below on white, Laura standing on the card's bottom edge (no scroll drift).
- **Cards (jobs, audience):** clip-path wipe open, the drawing settles from a slight zoom, then drifts with scroll.
- **How it works:** pinned for ~1.25 screens per step. Each close-up is built by the scroll itself (every part
  in its order: chips slide, cards pop, checks tick, bars fill, the score ring and counters run), held, then handed
  to the next step with a blur crossfade. The scroll settles on finished pictures (snap). Phones: each picture
  plays once when it comes into view.
- **Calls:** pinned sideways run on desktop; cards ride a wave as they pass the middle; day counts count up.
- **Features:** line icons draw themselves.
- **Quote:** words come up from a blur and fill blue with the scroll.
- **Pricing:** cards rise, the lists tick in.
- **FAQ:** the conversation arrives message by message; Laura types before each answer.
- **Footer:** the blue sheet rises with rounded top corners that flatten as it fills the screen; the LAURA letters
  rise out of the floor one by one.
- **Reload:** the scroll position is restored from sessionStorage after the pins are measured (Lenis + pins break the native restore).
- **Hover:** every clickable thing answers the pointer: cards lift 6px with a deeper soft shadow and the drawing grows 3%; CTAs fill pink and roll their label; pills, wordmark, burger and FAQ questions tint; footer links draw an underline; menu links slide in a little. Only on devices that hover.
- **Chrome:** a 2px blue reading line at the top; the nav hides while reading down; CTA labels roll on hover.

Reduced motion: no smooth scroll and no entrances; How it works still switches steps, with finished pictures.

## Not done / differences

- website-toolkit `builder apply` and the layout library were not used: the landing has its own design system
  (laura.css), and no library section matches it. The sections were ported by hand, like the Dzintaru rebuild.
- Links point at asklaura.work (sign-up, Open Calls, blog, legal) because those pages are not part of this build.
- No Figma contract, so visual-check ran as browser screenshots at 375 and 1280 px (`screenshots/`).

## Pages

All the pages a visitor sees before signing in, as static pages:

- `/` landing · `/pricing` (pricing section with the comparison open, plus pricing questions)
- `/open-calls` hub, 7 type pages, medium / region / closing-month pages and 60 call pages, from a snapshot of the
  public directory (`src/data/open-calls.json`, refresh with `node scripts/snapshot-open-calls.mjs`). Days left are
  counted at build time, so rebuild to keep them current.
- `/blog`, 8 posts (MDX in `src/content/blog`), tag pages
- `/sign-in`, `/sign-up`, `/get-started`: the forms are not wired to the studio; sending shows a note
- `/privacy` (Your data), `/terms`, `/404`

Not ported: the eligibility checker (`/open-calls/check`), email subscribe actions, RSS, OG cards.

## Type scale (10 Dec)

Archivo (condensed caps): hero H1 · H2 for every section title, How it works and the footer line · the footer wordmark.
Geist: numeral (days left, prices) · H3 (every card and step title) · lead 18–20 · body 16 · small 14 (pills, buttons, meta) · micro 12 semibold (numbers, labels).
The nav wordmark and the marquee bands sit outside the scale as graphics. Overrides live at the end of `src/styles/motion.css`.

## Preview deploy (Cloudflare)

Live at https://laura-astro.luxman-america.workers.dev (a Worker that serves static assets; Pages now hands new projects to Workers).
It is hidden from search: `meta robots noindex` and `Disallow: /`. Redeploy:

    PUBLIC_NOINDEX=1 npm run build && npx wrangler deploy
