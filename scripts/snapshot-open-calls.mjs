#!/usr/bin/env node
/**
 * Snapshot of Laura's public Open Calls directory (https://asklaura.work/open-calls) as PublicCall-shaped records,
 * written to src/data/open-calls.json. The real pool lives in a database this site does not have, so the static
 * directory is built from the public pages: the hub and the type pages give the slugs (from their ItemList JSON-LD),
 * each call's page gives the facts (from its visible HTML).
 *
 * Polite on purpose: one request at a time, a short pause between them, at most MAX_DETAILS call pages.
 *
 *   node scripts/snapshot-open-calls.mjs            # writes src/data/open-calls.json
 *   node scripts/snapshot-open-calls.mjs --max 30   # fewer call pages
 */
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ORIGIN = "https://asklaura.work";
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../src/data/open-calls.json");
const argMax = process.argv.indexOf("--max");
const MAX_DETAILS = argMax > 0 ? Number(process.argv[argMax + 1]) : 60;
const PAUSE_MS = 400;
const UA = "Mozilla/5.0 (compatible; laura-astro-snapshot/1.0)";

const TYPE_SLUGS = { residencies: "residency", grants: "grant", prizes: "prize", commissions: "commission", fellowships: "fellowship", "festival-calls": "festival", calls: "open-call" };
const TYPE_BY_LABEL = { "Open call": "open-call", Residency: "residency", Grant: "grant", Prize: "prize", "Festival call": "festival", Commission: "commission", Fellowship: "fellowship" };
// /open-calls/for/<slug> → taxonomy medium id (src/lib/open-calls/pages.ts, MEDIUM_SLUGS).
const MEDIUM_BY_SLUG = {
  painting: "painting", drawing: "drawing", sculpture: "sculpture", photography: "photography", printmaking: "printmaking",
  illustration: "illustration", "mixed-media": "mixed-media", "textile-art": "textile", ceramics: "ceramics", "digital-art": "digital",
  "generative-art": "generative", "ai-art": "ai", "xr-vr": "xr", installation: "installation", "video-art": "video-art",
  "graphic-design": "graphic", branding: "branding", "ux-design": "ux", "product-design": "product", architecture: "spatial",
  fashion: "fashion", "design-awards": "design-awards", "sound-art": "sound-art", "sound-residencies": "sound-residency",
  "live-av": "live-av", "av-festivals": "av-festival", "any-discipline": "any-discipline",
};
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const SHORT = MONTHS.map((m) => m.slice(0, 3));
const CURRENCY = { "€": "EUR", "£": "GBP", $: "USD", US$: "USD", CA$: "CAD", A$: "AUD", NZ$: "NZD", HK$: "HKD", MX$: "MXN", R$: "BRL", "¥": "JPY", "CN¥": "CNY", "₩": "KRW", "₹": "INR", "₪": "ILS", NT$: "TWD", "₺": "TRY", "₱": "PHP" };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(path) {
  const res = await fetch(ORIGIN + path, { headers: { "user-agent": UA, accept: "text/html" } });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  const html = await res.text();
  await sleep(PAUSE_MS);
  return html;
}

function decode(s) {
  return s
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function jsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
    try { return [JSON.parse(m[1])]; } catch { return []; }
  });
}

function listSlugs(html) {
  const list = jsonLd(html).find((d) => d["@type"] === "ItemList");
  return (list?.itemListElement ?? []).map((i) => new URL(i.url).pathname.split("/").pop()).filter(Boolean);
}

/** "10 December 2026, 22:59 UTC" → ISO. */
function parseCloses(text) {
  const m = /^(\d{1,2}) ([A-Za-z]+) (\d{4}), (\d{2}):(\d{2}) UTC/.exec(text);
  if (!m) return null;
  const month = MONTHS.indexOf(m[2].toLowerCase());
  if (month < 0) return null;
  return new Date(Date.UTC(Number(m[3]), month, Number(m[1]), Number(m[4]), Number(m[5]))).toISOString();
}

/** "9 Dec 2026" → ISO. */
function parseShort(text) {
  const m = /(\d{1,2}) ([A-Za-z]{3}) (\d{4})/.exec(text ?? "");
  if (!m) return null;
  const month = SHORT.indexOf(m[2].toLowerCase());
  return month < 0 ? null : new Date(Date.UTC(Number(m[3]), month, Number(m[1]), 12)).toISOString();
}

/** "€35" / "CA$20" / "CHF 30" / "Free to enter" / "Not stated" → { fee, currency }. */
function parseFee(text) {
  if (!text || /not stated/i.test(text)) return { fee: null, currency: null };
  if (/free/i.test(text)) return { fee: 0, currency: null };
  const num = /([\d.,]+)/.exec(text);
  if (!num) return { fee: null, currency: null };
  const fee = Number(num[1].replace(/,/g, ""));
  const sym = text.replace(num[1], "").replace(/\s+/g, "").trim();
  const currency = CURRENCY[sym] ?? (/^[A-Z]{3}$/.test(sym) ? sym : null);
  return { fee: Number.isFinite(fee) ? fee : null, currency };
}

function parseCall(slug, html) {
  const main = html.slice(html.indexOf("<main"), html.indexOf('aria-labelledby="similar"'));
  const ld = jsonLd(html);
  const page = ld.find((d) => d["@type"] === "WebPage") ?? {};

  const title = decode(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(main)?.[1] ?? page.name ?? slug);
  const organiser = decode(/<\/h1><p[^>]*>([\s\S]*?)<\/p>/.exec(main)?.[1] ?? "");

  // The line above the title: type · where · Checked by Laura · date.
  const kicker = /<p class="mt-6 text-xs[^"]*">([\s\S]*?)<\/p>/.exec(main)?.[1] ?? "";
  const parts = kicker.split(/<span aria-hidden="true"> · <\/span>/).map(decode);
  const typeLabel = parts[0];
  const where = parts[1] ?? null;
  const checked = parts.find((p) => p.startsWith("Checked by Laura"));

  const rows = {};
  for (const m of main.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt><dd[^>]*>([\s\S]*?)<\/dd>/g)) rows[decode(m[1])] = m[2];

  const closesRaw = rows["Closes"] ?? "";
  const closesText = decode(/<span class="block">([\s\S]*?)<span/.exec(closesRaw)?.[1] ?? closesRaw);
  const deadline = parseCloses(closesText);
  const wording = /The organiser says: ([\s\S]*?)<\/span>/.exec(closesRaw)?.[1];
  const deadlineWording = wording ? decode(wording) : !deadline && closesText && closesText !== "No fixed deadline" ? closesText : null;

  const award = rows["What you get"] ? decode(rows["What you get"]) : null;
  const whoRaw = rows["Who can apply"] ? decode(rows["Who can apply"]) : null;
  const eligibility = whoRaw && whoRaw !== "Open internationally" && whoRaw !== "See the organiser's page" ? whoRaw : null;
  const { fee, currency } = parseFee(rows["Entry fee"] ? decode(rows["Entry fee"]) : null);
  const location = rows["Where"] ? decode(rows["Where"]) : null;
  const stage = rows["Career stage"] ? decode(rows["Career stage"]).replace(/ artists$/, "").toLowerCase() : null;

  const mediums = [...(/aria-label="Mediums">([\s\S]*?)<\/ul>/.exec(main)?.[1] ?? "").matchAll(/href="\/open-calls\/for\/([^"]+)"/g)]
    .map((m) => MEDIUM_BY_SLUG[m[1]]).filter(Boolean);

  const summary = /<\/ul><p class="mt-6[^"]*">([\s\S]*?)<\/p>/.exec(main)?.[1] ?? /<\/dl><p class="mt-6[^"]*">([\s\S]*?)<\/p>/.exec(main)?.[1];
  const url = /<a href="([^"]+)" rel="nofollow noopener"[^>]*>(Apply on|See) the organiser/.exec(main)?.[1];
  const image = /<img src="([^"]+)"/.exec(main)?.[1] ?? null;
  const closed = /<p class="font-medium">Closed<\/p>/.test(main) || /Closed<\/span>/.test(closesRaw);

  const regions = [];
  if (where === "Online" || /online|remote|virtual/i.test(location ?? "")) regions.push("online");

  return {
    id: slug,
    slug,
    title,
    organiser,
    type: TYPE_BY_LABEL[typeLabel] ?? "open-call",
    mediums,
    regions,
    location,
    openInternational: whoRaw === "Open internationally" || (!location && where === "Anywhere") || /worldwide|international|anywhere|all nationalities|any country/i.test(eligibility ?? "") ? true : null,
    careerStage: stage,
    fee,
    feeCurrency: currency,
    award,
    awardUsd: null,
    eligibility,
    summary: summary ? decode(summary) : null,
    deadline,
    deadlineWording,
    url: url ? decode(url) : `${ORIGIN}/open-calls/${slug}`,
    imageUrl: image ? decode(image) : null,
    status: closed ? "closed" : "open",
    verifiedAt: parseShort(checked),
    updatedAt: page.dateModified ?? new Date().toISOString(),
  };
}

async function main() {
  // Slugs per list, in list order (closing soonest first).
  const lists = [];
  const hub = await get("/open-calls");
  lists.push(listSlugs(hub));
  for (const slug of Object.keys(TYPE_SLUGS)) {
    try {
      lists.push(listSlugs(await get(`/open-calls/${slug}`)));
    } catch (e) {
      console.warn(`skip /open-calls/${slug}: ${e.message}`);
    }
  }
  // Round-robin across the lists so every type gets some calls inside the cap.
  const picked = [];
  for (let i = 0; picked.length < MAX_DETAILS && lists.some((l) => i < l.length); i++) {
    for (const l of lists) {
      if (picked.length >= MAX_DETAILS) break;
      if (l[i] && !picked.includes(l[i])) picked.push(l[i]);
    }
  }
  console.log(`${picked.length} call pages to fetch`);

  const calls = [];
  for (const slug of picked) {
    try {
      const call = parseCall(slug, await get(`/open-calls/${slug}`));
      calls.push(call);
      process.stdout.write(".");
    } catch (e) {
      console.warn(`\nskip ${slug}: ${e.message}`);
    }
  }
  console.log();
  if (!calls.length) throw new Error("no calls scraped");

  await mkdir(dirname(OUT), { recursive: true });
  const snapshot = { source: `${ORIGIN}/open-calls`, fetchedAt: new Date().toISOString(), calls };
  await writeFile(OUT, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`wrote ${calls.length} calls to ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
