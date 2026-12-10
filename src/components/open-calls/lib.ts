/**
 * The Open Calls directory, ported from Laura's Next app (src/lib/open-calls/{types,pages,rules,format,chips}.ts)
 * for a static site. The pool is a snapshot of the public pages (src/data/open-calls.json, written by
 * scripts/snapshot-open-calls.mjs). "Now" is the build time, so days left are counted when the site is built.
 */
import snapshot from "../../data/open-calls.json";

export type PublicCall = {
  id: string;
  slug: string;
  title: string;
  organiser: string;
  type: string;
  mediums: string[];
  regions: string[];
  location: string | null;
  openInternational: boolean | null;
  careerStage: string | null;
  fee: number | null;
  feeCurrency: string | null;
  award: string | null;
  awardUsd: number | null;
  eligibility: string | null;
  summary: string | null;
  deadline: string | null;
  deadlineWording: string | null;
  url: string;
  imageUrl: string | null;
  status: string;
  verifiedAt: string | null;
  updatedAt: string;
};

export const POOL: PublicCall[] = (snapshot as { calls: PublicCall[] }).calls;
export const SNAPSHOT_AT: string = (snapshot as { fetchedAt: string }).fetchedAt;

export const BASE_PATH = "/open-calls";

export type ListPage = {
  path: string;
  label: string;
  title: string;
  blurb: string;
  crumb: string;
  slug?: string;
  mediums?: string[];
  matches: (call: PublicCall) => boolean;
};

// Taxonomy (src/lib/social/taxonomy.ts) ---------------------------------------------------------------------------

const MEDIUM_GROUPS: Record<string, Record<string, string>> = {
  "visual-art": { painting: "Painting", drawing: "Drawing", sculpture: "Sculpture", photography: "Photography", printmaking: "Printmaking", illustration: "Illustration", "mixed-media": "Mixed media", textile: "Textile and fibre", ceramics: "Ceramics" },
  "new-media": { digital: "Digital art", generative: "Generative and code", ai: "AI art", xr: "XR / VR", installation: "Installation", "video-art": "Video art" },
  design: { graphic: "Graphic and type", branding: "Branding and identity", ux: "UX and digital product", product: "Product and industrial", spatial: "Spatial and architecture", fashion: "Fashion", "design-awards": "Design awards and research" },
  "sound-av": { "sound-art": "Sound art", "sound-residency": "Sound residencies", "live-av": "Live AV and performance", "av-festival": "AV and electronic arts festivals" },
  open: { "any-discipline": "Any discipline" },
};
const ALL_MEDIUMS = Object.values(MEDIUM_GROUPS).flatMap((g) => Object.entries(g).map(([medium, label]) => ({ medium, label })));
const LABEL_OF = new Map(ALL_MEDIUMS.map((m) => [m.medium, m.label]));

export function mediumLabel(medium: string): string {
  return LABEL_OF.get(medium) ?? medium;
}

// Types ----------------------------------------------------------------------------------------------------------

export const TYPE_PAGES: (ListPage & { type: string; slug: string })[] = [
  { type: "residency", slug: "residencies", label: "Residencies", title: "Artist residencies", blurb: "Time, space and often a stipend to make new work." },
  { type: "grant", slug: "grants", label: "Grants", title: "Grants for artists and designers", blurb: "Money for a project, research or your practice." },
  { type: "prize", slug: "prizes", label: "Prizes", title: "Art and design prizes", blurb: "Awards with prize money, shows or both." },
  { type: "commission", slug: "commissions", label: "Commissions", title: "Commissions for artists", blurb: "Paid briefs for new work, from public art to digital pieces." },
  { type: "fellowship", slug: "fellowships", label: "Fellowships", title: "Fellowships for artists", blurb: "Funded time with an institution, usually with support and a cohort." },
  { type: "festival", slug: "festival-calls", label: "Festival calls", title: "Festival calls for artists", blurb: "Calls to show work at festivals of art, media, sound and design." },
  { type: "open-call", slug: "calls", label: "General open calls", title: "General open calls", blurb: "Exhibitions, publications, talks and other calls that are not a prize, grant or residency." },
].map((p) => ({ ...p, path: `${BASE_PATH}/${p.slug}`, crumb: p.label, matches: (c: PublicCall) => c.type === p.type }));

const TYPE_LABEL: Record<string, string> = {
  "open-call": "Open call", residency: "Residency", grant: "Grant", prize: "Prize", festival: "Festival call", commission: "Commission", fellowship: "Fellowship",
};

export function typeLabel(type: string): string {
  return TYPE_LABEL[type] ?? "Open call";
}

export function typePageFor(type: string) {
  return TYPE_PAGES.find((p) => p.type === type);
}

/** Words the directory's own pages use, so a call can never take their address (src/lib/open-calls/slug.ts). */
export const RESERVED_SLUGS = new Set([
  "residencies", "grants", "prizes", "commissions", "fellowships", "festival-calls", "calls",
  "for", "closing", "in", "page", "card", "confirm", "subscribe", "search", "all", "email", "unsubscribe", "check",
]);

// Mediums --------------------------------------------------------------------------------------------------------

const MEDIUM_SLUGS: Record<string, { slug: string; who: string }> = {
  painting: { slug: "painting", who: "painters" },
  drawing: { slug: "drawing", who: "artists who draw" },
  sculpture: { slug: "sculpture", who: "sculptors" },
  photography: { slug: "photography", who: "photographers" },
  printmaking: { slug: "printmaking", who: "printmakers" },
  illustration: { slug: "illustration", who: "illustrators" },
  "mixed-media": { slug: "mixed-media", who: "mixed-media artists" },
  textile: { slug: "textile-art", who: "textile and fibre artists" },
  ceramics: { slug: "ceramics", who: "ceramic artists" },
  digital: { slug: "digital-art", who: "digital artists" },
  generative: { slug: "generative-art", who: "generative and code artists" },
  ai: { slug: "ai-art", who: "AI artists" },
  xr: { slug: "xr-vr", who: "XR and VR artists" },
  installation: { slug: "installation", who: "installation artists" },
  "video-art": { slug: "video-art", who: "video artists" },
  graphic: { slug: "graphic-design", who: "graphic designers" },
  branding: { slug: "branding", who: "brand designers" },
  ux: { slug: "ux-design", who: "UX and product designers" },
  product: { slug: "product-design", who: "product and industrial designers" },
  spatial: { slug: "architecture", who: "architects and spatial designers" },
  fashion: { slug: "fashion", who: "fashion designers" },
  "design-awards": { slug: "design-awards", who: "designers entering awards" },
  "sound-art": { slug: "sound-art", who: "sound artists" },
  "sound-residency": { slug: "sound-residencies", who: "sound artists looking for a residency" },
  "live-av": { slug: "live-av", who: "live AV and performance artists" },
  "av-festival": { slug: "av-festivals", who: "AV and electronic artists" },
  "any-discipline": { slug: "any-discipline", who: "artists in any discipline" },
};

function mediumPage(slug: string, label: string, mediums: string[], title: string, blurb: string): ListPage & { slug: string } {
  return { slug, mediums, label, title, blurb, crumb: label, path: `${BASE_PATH}/for/${slug}`, matches: (c) => c.mediums.some((m) => mediums.includes(m)) };
}

export const MEDIUM_PAGES = [
  ...ALL_MEDIUMS.map(({ medium, label }) => {
    const m = MEDIUM_SLUGS[medium];
    return mediumPage(m.slug, label, [medium], `Open calls for ${m.who}`, `Open calls, residencies, grants and prizes for ${m.who}.`);
  }),
  mediumPage("design", "All design", Object.keys(MEDIUM_GROUPS.design), "Open calls for designers", "Awards, competitions, residencies and grants for graphic, product, UX, fashion and spatial designers."),
];

export function mediumPageFor(medium: string) {
  const slug = MEDIUM_SLUGS[medium]?.slug;
  return slug ? MEDIUM_PAGES.find((p) => p.slug === slug) : undefined;
}

// Regions --------------------------------------------------------------------------------------------------------

const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho",
  "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
  "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia",
  "Washington", "West Virginia", "Wisconsin", "Wyoming",
];
const US_CODES = "AL|AK|AZ|AR|CA|CO|CT|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC";
const EUROPE = [
  "Europe", "European", "EU", "Albania", "Andorra", "Austria", "Belgium", "Bosnia", "Bulgaria", "Croatia", "Cyprus", "Czech", "Czechia", "Denmark", "Estonia",
  "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "Ireland", "Italy", "Kosovo", "Latvia", "Liechtenstein", "Lithuania", "Luxembourg",
  "Malta", "Moldova", "Monaco", "Montenegro", "Netherlands", "North Macedonia", "Norway", "Poland", "Portugal", "Romania", "San Marino", "Serbia",
  "Slovakia", "Slovenia", "Spain", "Sweden", "Switzerland", "Ukraine", "United Kingdom", "UK", "England", "Scotland", "Wales", "Tbilisi",
];
const LATIN_AMERICA = [
  "Latin America", "Mexico", "México", "Guatemala", "Belize", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama", "Cuba", "Dominican Republic",
  "Puerto Rico", "Colombia", "Venezuela", "Ecuador", "Peru", "Perú", "Bolivia", "Brazil", "Brasil", "Paraguay", "Uruguay", "Argentina", "Chile",
];

function words(list: string[]) {
  return new RegExp(`(^|[^\\p{L}])(${list.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?=$|[^\\p{L}])`, "u");
}

const RX = {
  us: new RegExp(`(^|[^\\p{L}])(USA|U\\.S\\.A?\\.?|US|United States)(?=$|[^\\p{L}])|${words(US_STATES.filter((s) => s !== "Georgia")).source}|,\\s*(${US_CODES})\\s*(,|$)|Georgia,\\s*(USA|US)|(Atlanta|Savannah),\\s*Georgia|New York City|NYC|Brooklyn|Los Angeles|San Francisco|Chicago|Miami|Seattle|Boston|Detroit|Philadelphia|Bay Area`, "u"),
  california: /California|,\s*CA\s*(,|$)|Los Angeles|San Francisco|Oakland|San Diego|Bay Area|Berkeley|Palo Alto|San Jose|Sacramento|Santa Monica|Pasadena|Joshua Tree|Santa Barbara|Santa Cruz/,
  newYork: /New York|NYC|Brooklyn|Manhattan|Queens|Bronx|Staten Island|,\s*NY\s*(,|$)/,
  uk: /United Kingdom|(^|[^\p{L}])(UK|U\.K\.|England|Scotland|Wales|Northern Ireland|Britain|London|Glasgow|Edinburgh|Manchester|Bristol|Liverpool|Leeds|Birmingham|Cardiff|Belfast)(?=$|[^\p{L}])/u,
  europe: words(EUROPE),
  canada: /Canada|Toronto|Montr[eé]al|Vancouver|Ottawa|Calgary|Winnipeg|Halifax|Qu[eé]bec|,\s*(ON|QC|BC|AB|MB|NS|NB|SK)\s*(,|$)/,
  latinAmerica: words(LATIN_AMERICA),
  online: /online|remote|virtual/i,
  australia: /Australia|New Zealand|Aotearoa|Sydney|Melbourne|Brisbane|Perth|Adelaide|Auckland|Wellington/,
  japan: /Japan|Tokyo|Kyoto|Osaka/,
  korea: /South Korea|Korea|Seoul|Busan/,
  germany: /Germany|Deutschland|Berlin|Munich|München|Hamburg|Cologne|Köln|Leipzig|Frankfurt|Düsseldorf|Stuttgart/,
  france: /France|Paris|Lyon|Marseille|Nantes|Bordeaux|Lille|Toulouse/,
  italy: /Italy|Italia|Rome|Roma|Milan|Milano|Venice|Venezia|Turin|Torino|Florence|Firenze|Naples|Napoli|Sardinia|Sicily|Cagliari/,
  netherlands: /Netherlands|Holland|Amsterdam|Rotterdam|The Hague|Den Haag|Utrecht|Eindhoven/,
};

const loc = (c: PublicCall) => c.location ?? "";
const inRegion = (c: PublicCall, r: string) => c.regions.includes(r);

const REGION_MATCHERS: Record<string, (c: PublicCall) => boolean> = {
  international: (c) => c.openInternational === true,
  online: (c) => inRegion(c, "online") || RX.online.test(loc(c)),
  us: (c) => (RX.us.test(loc(c)) && !RX.canada.test(loc(c))) || RX.california.test(loc(c)) || RX.newYork.test(loc(c)),
  california: (c) => RX.california.test(loc(c)),
  "new-york": (c) => RX.newYork.test(loc(c)),
  canada: (c) => RX.canada.test(loc(c)),
  "latin-america": (c) => RX.latinAmerica.test(loc(c).replace(/New Mexico/g, "")),
  europe: (c) => inRegion(c, "europe") || RX.europe.test(loc(c)) || RX.uk.test(loc(c)),
  uk: (c) => RX.uk.test(loc(c)),
  germany: (c) => RX.germany.test(loc(c)),
  france: (c) => RX.france.test(loc(c)),
  italy: (c) => RX.italy.test(loc(c)),
  netherlands: (c) => RX.netherlands.test(loc(c)),
  asia: (c) => inRegion(c, "asia-pacific") && !RX.australia.test(loc(c)),
  japan: (c) => RX.japan.test(loc(c)),
  "south-korea": (c) => RX.korea.test(loc(c)),
  australia: (c) => RX.australia.test(loc(c)),
  "middle-east": (c) => inRegion(c, "middle-east"),
  africa: (c) => inRegion(c, "africa"),
};

const REGION_NAMES: [slug: string, label: string, title: string][] = [
  ["international", "Open internationally", "International open calls"],
  ["online", "Online", "Online open calls"],
  ["us", "United States", "Open calls in the US"],
  ["california", "California", "Open calls in California"],
  ["new-york", "New York", "Open calls in New York"],
  ["canada", "Canada", "Open calls in Canada"],
  ["latin-america", "Latin America", "Open calls in Latin America"],
  ["europe", "Europe", "Open calls in Europe"],
  ["uk", "United Kingdom", "Open calls in the UK"],
  ["germany", "Germany", "Open calls in Germany"],
  ["france", "France", "Open calls in France"],
  ["italy", "Italy", "Open calls in Italy"],
  ["netherlands", "Netherlands", "Open calls in the Netherlands"],
  ["asia", "Asia", "Open calls in Asia"],
  ["japan", "Japan", "Open calls in Japan"],
  ["south-korea", "South Korea", "Open calls in South Korea"],
  ["australia", "Australia and New Zealand", "Open calls in Australia and New Zealand"],
  ["middle-east", "Middle East", "Open calls in the Middle East"],
  ["africa", "Africa", "Open calls in Africa"],
];

export const REGION_PAGES: (ListPage & { slug: string })[] = REGION_NAMES.map(([slug, label, title]) => ({
  slug, label, title, crumb: label,
  blurb: slug === "international"
    ? "Calls that say artists from anywhere can apply."
    : slug === "online" ? "Calls you can take part in from anywhere, online or remote." : `Calls that take place in ${title.replace(/^Open calls in /, "")}, or are for artists there.`,
  path: `${BASE_PATH}/in/${slug}`,
  matches: REGION_MATCHERS[slug],
}));

// Months ---------------------------------------------------------------------------------------------------------

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

export function monthSlug(date: Date | string): string {
  const d = new Date(date);
  return `${MONTHS[d.getUTCMonth()]}-${d.getUTCFullYear()}`;
}

function monthPage(year: number, month: number): ListPage & { slug: string } {
  const name = `${MONTHS[month][0].toUpperCase()}${MONTHS[month].slice(1)} ${year}`;
  const slug = `${MONTHS[month]}-${year}`;
  return {
    slug, label: name, crumb: `Closing ${name}`, title: `Open calls closing in ${name}`,
    blurb: `Every call with a deadline in ${name}, closing soonest first.`,
    path: `${BASE_PATH}/closing/${slug}`,
    matches: (c) => !!c.deadline && monthSlug(c.deadline) === slug,
  };
}

/** The current month and the next 11. */
export function monthPages(now: Date): (ListPage & { slug: string })[] {
  return Array.from({ length: 12 }, (_, i) => {
    const year = now.getUTCFullYear() + Math.floor((now.getUTCMonth() + i) / 12);
    return monthPage(year, (now.getUTCMonth() + i) % 12);
  });
}

// The hub --------------------------------------------------------------------------------------------------------

export const HUB: ListPage = {
  path: BASE_PATH,
  label: "All open calls",
  crumb: "Open Calls",
  title: "Open calls for artists and designers",
  blurb: "Open calls, residencies, grants, prizes and commissions for visual artists, designers and sound artists. Closing soonest first.",
  matches: () => true,
};

// Rules (src/lib/open-calls/rules.ts) ----------------------------------------------------------------------------

const DAY = 86_400_000;
export const PER_PAGE = 30;
export const CLOSED_KEEP_DAYS = 60;

export function isClosed(call: Pick<PublicCall, "status" | "deadline">, now: Date): boolean {
  if (call.status !== "open") return true;
  return !!call.deadline && new Date(call.deadline).getTime() < now.getTime();
}

export function closedAt(call: Pick<PublicCall, "status" | "deadline" | "updatedAt">, now: Date): Date | null {
  if (!isClosed(call, now)) return null;
  if (call.deadline && new Date(call.deadline).getTime() < now.getTime()) return new Date(call.deadline);
  return new Date(call.updatedAt);
}

export function daysLeft(deadline: string | null, now: Date): number | null {
  if (!deadline) return null;
  const ms = new Date(deadline).getTime() - now.getTime();
  if (ms < 0) return null;
  return Math.floor(ms / DAY);
}

export function isFresh(call: Pick<PublicCall, "status" | "deadline" | "updatedAt">, now: Date): boolean {
  const closed = closedAt(call, now);
  return !closed || now.getTime() - closed.getTime() < CLOSED_KEEP_DAYS * DAY;
}

export function byDeadline(a: Pick<PublicCall, "deadline" | "title">, b: Pick<PublicCall, "deadline" | "title">): number {
  const da = a.deadline ? new Date(a.deadline).getTime() : Infinity;
  const db = b.deadline ? new Date(b.deadline).getTime() : Infinity;
  return da === db ? a.title.localeCompare(b.title) : da - db;
}

/** Open calls closing soonest first, then calls closed in the last 60 days, most recently closed first. */
export function listCalls(calls: PublicCall[], matches: (c: PublicCall) => boolean, now: Date) {
  const mine = calls.filter((c) => matches(c) && isFresh(c, now));
  const open = mine.filter((c) => !isClosed(c, now)).sort(byDeadline);
  const closed = mine.filter((c) => isClosed(c, now)).sort((a, b) => (closedAt(b, now)?.getTime() ?? 0) - (closedAt(a, now)?.getTime() ?? 0));
  return { open, closed, all: [...open, ...closed] };
}

export function similarCalls(call: PublicCall, calls: PublicCall[], now: Date, limit = 3): PublicCall[] {
  const shared = (c: PublicCall) => c.mediums.filter((m) => call.mediums.includes(m)).length;
  return calls
    .filter((c) => c.id !== call.id && !isClosed(c, now) && (shared(c) > 0 || c.type === call.type))
    .sort((a, b) => Number(shared(b) > 0) - Number(shared(a) > 0) || byDeadline(a, b))
    .slice(0, limit);
}

// Format (src/lib/open-calls/format.ts) --------------------------------------------------------------------------

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function longDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function closesAt(iso: string): string {
  const time = new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return `${longDate(iso)}, ${time} UTC`;
}

export function feeText(fee: number | null, currency: string | null): string | null {
  if (fee === null) return null;
  if (fee === 0) return "Free to enter";
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD", maximumFractionDigits: fee % 1 ? 2 : 0 }).format(fee);
  } catch {
    return `${fee} ${currency ?? ""}`.trim();
  }
}

/** The pink block: "12" + "days left", "Today", "Closed" or "Open" (no deadline). */
export function countdown(call: Pick<PublicCall, "deadline" | "status">, now: Date): { big: string; small: string[]; closed: boolean } {
  if (isClosed(call, now)) return { big: "Closed", small: call.deadline ? [shortDate(call.deadline)] : [], closed: true };
  const days = daysLeft(call.deadline, now);
  if (days === null) return { big: "Open", small: ["no fixed", "deadline"], closed: false };
  if (days === 0) return { big: "Today", small: ["last", "day"], closed: false };
  return { big: String(days), small: days === 1 ? ["day", "left"] : ["days", "left"], closed: false };
}

export function countdownText(call: Pick<PublicCall, "deadline" | "status">, now: Date): string | null {
  if (isClosed(call, now)) return "Closed";
  const days = daysLeft(call.deadline, now);
  if (days === null) return null;
  if (days === 0) return "Closes today";
  return `${days} ${days === 1 ? "day" : "days"} left`;
}

export function mediumList(mediums: string[]): string {
  return mediums.map(mediumLabel).join(", ");
}

export function whereText(call: Pick<PublicCall, "location" | "regions" | "openInternational">): string {
  if (call.location) return call.location;
  if (call.regions.includes("online")) return "Online";
  return call.openInternational ? "Anywhere" : "See the call";
}

export function whoCanApply(call: Pick<PublicCall, "eligibility" | "openInternational">): string {
  if (call.eligibility) return call.eligibility;
  if (call.openInternational) return "Open internationally";
  return "See the organiser's page";
}

export function awardText(call: Pick<PublicCall, "award">): string {
  return call.award || "See the call";
}

// Chips (src/lib/open-calls/chips.ts) ----------------------------------------------------------------------------

export type Chip = { label: string; href: string; count: number; active: boolean };
export type ChipGroup = { name: string; chips: Chip[] };

/** Links to the type, medium, region and month pages, each with its count of open calls. Empty ones are left out. */
export function chipGroups(calls: PublicCall[], current: Pick<ListPage, "path">, now: Date): ChipGroup[] {
  const open = calls.filter((c) => !isClosed(c, now));
  const group = (name: string, pages: ListPage[]): ChipGroup => ({
    name,
    chips: pages
      .map((p) => ({ label: p.label, href: p.path, count: open.filter(p.matches).length, active: p.path === current.path }))
      .filter((c) => c.count > 0 || c.active),
  });
  return [group("Type", TYPE_PAGES), group("Medium", MEDIUM_PAGES), group("Where", REGION_PAGES), group("Closing", monthPages(now))]
    .filter((g) => g.chips.length);
}

/** Only list pages with at least one call to show get built: a static site has no use for empty pages. */
export function hasCalls(page: ListPage, now: Date): boolean {
  return listCalls(POOL, page.matches, now).all.length > 0;
}

export function crumbsFor(page: ListPage) {
  const base = [{ href: "/", label: "Laura" }, { href: HUB.path, label: "Open Calls" }];
  return page === HUB ? base : [...base, { href: page.path, label: page.crumb }];
}
