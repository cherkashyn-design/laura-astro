/** Copy for the Laura landing. Product claims follow what the studio does today. */

export const META = {
  title: "Laura — The studio manager for digital-native & contemporary artists",
  description: "Laura finds open calls, commissions, grants and residencies for digital-native, computational, AI, immersive, audiovisual and contemporary studio artists.",
};

export const HERO = {
  lines: ["Finds open calls", "that fit you"],
  /** The words in the last line that sit on a sun sticker. */
  sticker: "fit you",
  pills: ["Studio manager", "For digital-native & studio artists", "Reads the small print"],
};

export const BANDS = {
  solid: ["Open calls", "Commissions", "Residencies", "Arts & tech grants", "Festival awards", "Fellowships"],
  outline: ["Deadlines held", "Tech riders ready", "Small print read", "You submit"],
};

/** What Laura does: three jobs, each with the drawing of Laura doing it. */
export const JOBS = {
  kicker: "What Laura does",
  title: ["Three jobs,", "off your desk"],
  items: [
    {
      title: "Finds opportunities for you",
      body: "Open calls, grants, residencies, commissions and awards that fit your practice, found before they close.",
      img: "/laura/star.svg",
      width: 453,
      height: 962,
      alt: "Laura pointing up at a star",
    },
    {
      title: "Helps you fill in applications",
      body: "She reads the call, drafts your answers from your profile and prepares the documents. You check them and submit.",
      img: "/laura/digital.svg",
      width: 873,
      height: 953,
      alt: "Laura holding a checklist beside an artist working at a desk",
    },
    {
      title: "Puts your work into a presentation",
      body: "She picks the works that suit each call and gathers images, captions and details into a portfolio ready to send.",
      img: "/laura/handover.svg",
      width: 580,
      height: 983,
      alt: "Laura holding a coffee while a hand passes her a folder",
    },
  ],
} as const;

export const AUDIENCE = {
  kicker: "Who it’s for",
  title: ["Built for", "your practice"],
  items: [
    {
      num: "01",
      title: "Studio",
      body: "Painting, drawing, works on paper, printmaking, editions and plotter prints.",
      kept: "dimensions, edition sheets, framing and shipping notes.",
      img: "/laura/generative.svg",
      width: 901,
      height: 982,
      alt: "Laura with a checklist beside an artist at a studio worktable with framed works on the wall",
    },
    {
      num: "02",
      title: "Camera & image",
      body: "Photography (documentary, fine art, conceptual), photobooks, lens-based and archival image work.",
      kept: "image sets, print sizes, captions, series statements.",
      img: "/laura/photography.svg",
      width: 950,
      height: 982,
      alt: "Laura ticking a checklist beside a photographer with a camera at a wall of pinned prints",
    },
    {
      num: "03",
      title: "Object & craft",
      body: "Sculpture, ceramics, textile, fibre and carpet, glass, wood and metal, craft and design objects.",
      kept: "materials, weights, crating and install notes.",
      img: "/laura/sculpture.svg",
      width: 938,
      height: 982,
      alt: "Laura ticking a checklist beside a sculptor shaping a carved form on a plinth, with a weaving loom behind",
    },
    {
      num: "04",
      title: "Space & site",
      body: "Installation, site-specific and public art, projection mapping, immersive rooms, domes, LED and light, XR.",
      kept: "floor plans, room sizes, technical riders, budgets.",
      img: "/laura/immersive.svg",
      width: 989,
      height: 986,
      alt: "Laura with a clipboard inside a projection-mapped gallery room",
    },
    {
      num: "05",
      title: "Screen & sound",
      body: "Video art, moving image, experimental film, animation, sound art, live A/V and performance.",
      kept: "screening copies, excerpts, channel lists, festival history.",
      img: "/laura/audiovisual.svg",
      width: 918,
      height: 982,
      alt: "Laura holding a schedule beside an audiovisual artist at a modular synthesizer and waveform screen",
    },
    {
      num: "06",
      title: "Code & systems",
      body: "Generative and algorithmic art, AI, creative coding, data art, net art, on-chain works, games and interactive work.",
      kept: "model notes, tech specs, live links.",
      img: "/laura/computational.svg",
      width: 890,
      height: 982,
      alt: "Laura with a checklist beside a computational artist in front of a 3D wireframe torus display",
    },
  ],
  also: "Also: performance, social practice, writing and artistic research.",
} as const;

export const STUDIO = {
  kicker: "Inside the studio",
  title: ["Every morning,", "a clear next step"],
  note: "Your dashboard shows what fits, what’s due and what Laura suggests you do next.",
  nav: [
    { group: "Studio", items: ["Dashboard", "Opportunities", "Applications", "Calendar", "Portfolio", "Reports"] },
    { group: "Directory", items: ["Weekly plan", "People", "Organisations", "Places"] },
  ],
  header: {
    eyebrow: "Monday · 3 November",
    title: "Your studio, Orkhan",
    line: "4 active days this week · 3 applications moving.",
    days: [
      { label: "M", active: true },
      { label: "T", active: true },
      { label: "W", active: false },
      { label: "T", active: true },
      { label: "F", active: false },
      { label: "S", active: false },
      { label: "S", active: true, today: true },
    ],
    stats: [
      { label: "Matched calls", value: "14" },
      { label: "In preparation", value: "03" },
      { label: "Studio works", value: "18" },
      { label: "Materials ready", value: "5/6" },
    ],
  },
  move: {
    kicker: "Today’s move · Commission",
    when: "4 days left",
    title: "Signal/Noise 2027 — Immersive & A/V Commission",
    org: "Rotterdam · €18,000 production + €4,000 fee · No entry fee",
    note: "Your proposal and multi-projector technical rider are drafted from Latent Heritage. Add the media-server rental numbers to the budget and it is ready to send.",
    score: 94,
    work: "Latent Heritage (2025)",
    prompts: ["What should I apply to first?", "Check missing materials"],
  },
  matches: [
    {
      type: "Award",
      title: "Prix Ars Algorithmica — AI & Generative Systems",
      org: "Linz · Festival exhibition",
      meta: "€10,000 · No entry fee",
      days: "9d",
      score: 93,
      stage: "Drafting",
    },
    {
      type: "Residency",
      title: "Monolith 360° Dome & Spatial A/V Residency",
      org: "SAT · Montreal",
      meta: "6 weeks + CAD 12,000 · No entry fee",
      days: "14d",
      score: 90,
      stage: "Shortlisted",
    },
    {
      type: "Grant",
      title: "Northlight Computational & Media Arts Grant",
      org: "Northlight Foundation · New York",
      meta: "$15,000 unrestricted · No entry fee",
      days: "23d",
      score: 88,
      stage: "Saved",
    },
  ],
  checklist: [
    { label: "Artist statement & computational methodology", done: true },
    { label: "Exhibition CV & media festival history", done: true },
    { label: "4 work dossiers with 4K video captures", done: true },
    { label: "Projection, media-server & 8-ch audio rider", done: true },
    { label: "Hardware & compute budget sheet", done: false },
  ],
} as const;

/** How it works: four steps, each shown as an animated close-up of Laura's studio (how-art.tsx). */
export const TOUR = {
  kicker: "How it works",
  title: "How Laura does it",
  steps: [
    { art: "sources", title: "Searches around the clock", body: "Laura reads open-call sites, foundations, festivals and residencies day and night, and opens each call’s own page and PDFs." },
    { art: "match", title: "Checks every call against your profile", body: "Your practice, media, location and career stage decide what reaches you. Calls that don’t fit are held back, with the reason." },
    { art: "apply", title: "Applies with you", body: "Laura drafts the application from your profile and your answers in the chat, and picks your works. You check it and press Submit." },
    { art: "deadlines", title: "Watches your deadlines", body: "Every deadline goes on your calendar, and Laura reminds you before a call closes." },
  ],
} as const;

export const CALLS = {
  kicker: "Example calls · fictional organisations",
  title: ["On her desk", "this week"],
  items: [
    {
      id: "signal-noise-27",
      type: "Commission",
      title: "Signal/Noise 2027",
      org: "Signal/Noise Festival",
      location: "Rotterdam, NL",
      award: "€18,000 production + fee",
      fee: "No entry fee",
      daysLeft: 4,
      mediums: ["Immersive", "Generative", "Audiovisual"],
    },
    {
      id: "ars-algorithmica",
      type: "Award",
      title: "Prix Ars Algorithmica",
      org: "Kepler Hall Media Foundation",
      location: "Linz, AT",
      award: "€10,000 + main gallery show",
      fee: "No entry fee",
      daysLeft: 9,
      mediums: ["AI", "Computational", "Generative"],
    },
    {
      id: "monolith-dome",
      type: "Residency",
      title: "Monolith 360° Dome Lab",
      org: "Société des Arts Immersifs",
      location: "Montreal, CA",
      award: "6 weeks + CAD 12,000",
      fee: "No entry fee",
      daysLeft: 14,
      mediums: ["Immersive", "Projection", "Live A/V"],
    },
    {
      id: "northlight-grant",
      type: "Grant",
      title: "Northlight Computational Arts Grant",
      org: "Northlight Foundation",
      location: "New York, US",
      award: "$15,000 unrestricted",
      fee: "No entry fee",
      daysLeft: 23,
      mediums: ["Computational", "AI", "Immersive"],
    },
    {
      id: "kinetica-lab",
      type: "Open call",
      title: "Kinetica Real-Time Biennial",
      org: "Kraftwerk Media Space",
      location: "Berlin, DE",
      award: "€8,000 production + exhibition",
      fee: "€15 entry fee",
      daysLeft: 29,
      mediums: ["Computational", "Interactive", "Shaders"],
    },
    {
      id: "ems-av",
      type: "Residency",
      title: "Nordic Sound & Visuals Lab",
      org: "Klang & Bild Institutet",
      location: "Stockholm, SE",
      award: "4 weeks studio + €4,500",
      fee: "No entry fee",
      daysLeft: 34,
      mediums: ["Audiovisual", "Sound", "Live systems"],
    },
  ],
};

export const STEPS = {
  kicker: "How it works",
  title: ["How she", "works"],
  note: "Every call links back to the page it came from. You decide what to send.",
  items: [
    { a: "Find", b: "calls", icon: "search", body: "Choose your categories and Laura looks for new calls every day, on her own AI. Nothing to set up, and finding calls is free." },
    { a: "Check", b: "the fit", icon: "check", body: "Each call shows how well it fits your profile, who can apply, what it costs to enter and when it closes." },
    { a: "Draft", b: "applications", icon: "pen", body: "Prepare each application with your statement, CV and chosen works. You review it and submit it yourself." },
    { a: "Hold", b: "deadlines", icon: "calendar", body: "Deadlines and events on one calendar, so nothing closes without you noticing." },
    { a: "Keep", b: "the work", icon: "frame", body: "Your works and their details in one library, ready to choose for each application." },
  ],
} as const;

/** Key features, each with a line icon (icons.tsx). */
export const FEATURES = {
  kicker: "Why artists use her",
  title: ["Less admin,", "more studio"],
  items: [
    { icon: "clock", title: "Works around the clock", body: "Laura keeps looking while you sleep, travel or install a show. New calls are waiting in the morning." },
    { icon: "check", title: "Recommends only what fits", body: "You see the calls you can actually apply to. The rest are held back, with the reason." },
    { icon: "pen", title: "Type it once", body: "Your statement, CV, works and past answers are kept, so a new application starts from them, not from a blank form." },
    { icon: "calendar", title: "Watches your deadlines", body: "Every deadline on one calendar, with a reminder before a call closes." },
  ],
} as const;

export const FOUNDER = {
  kicker: "Why she exists",
  quote: "I spent more nights reading open-call small print than making work. Laura reads it for me now, and I still decide where my work goes.",
  name: "Orkhan Mammadov",
  role: "Computational Artist · Founder, Genieart",
};

export const FAQ = {
  kicker: "Questions",
  title: ["Questions,", "answered flatly"],
  items: [
    ["What is Laura?", "A studio manager for artists. I find open calls, grants, residencies and awards that fit your practice, and keep your work, applications and deadlines together."],
    ["Who is it for?", "Any contemporary artist whose work moves through open calls, grants, residencies and exhibitions: painters, photographers, sculptors, installation, film and sound artists, and digital and AI artists alike."],
    ["Do you submit applications for me?", "No. I help you prepare. You review your materials and submit on the organiser’s website. The fit score helps you judge relevance. It does not predict acceptance."],
    ["How does the research work?", "You choose categories and I search every day, on my own AI. There is no key to set up and finding calls is free. I read the source page of each result before adding it."],
    ["Are you available now?", "Yes. Sign up free: Artist Profile, work library, daily research, fit checks and a deadline calendar cost nothing. When a call fits, I do the application with you for $1, and your first 3 are free."],
    ["Why do you look so serious?", "I have read a lot of eligibility criteria today. It’s nothing personal."],
  ] as [string, string][],
};

export const FOOTER = {
  title: ["Right,", "back to work"],
  cta: "Find calls free. $1 when Laura applies with you, and your first 3 are free.",
  line: "The studio manager for artists.",
  marquee: ["Estd. 2026", "Made in San Francisco", "Reads the small print", "You submit", "$1 per application"],
  /** The company that sells Laura and takes payment. */
  company: "Genieart, Inc.",
};

/** Pricing copy, from pricing.tsx. */
export const PRICING = {
  kicker: "Pricing",
  title: ["Find calls free,", "pay $1 when you apply"],
  billingNote: "Pay per application · sales tax handled at checkout",
  plans: [
    {
      num: "01",
      tag: "Free · always",
      accent: "sky" as const,
      name: "Find and check calls",
      blurb: "Laura looks for you every day and tells you what fits, with nothing to set up.",
      price: 0,
      per: "free",
      periodLabel: "No card · first 3 applications included",
      cta: "Start free",
      href: "/sign-up",
      featured: false,
      points: [
        "Open calls, grants and residencies found for you every day",
        "Fit and eligibility checked against your practice",
        "Deadline calendar and reminders",
        "Portfolio, statements, CV and application inbox",
        "Laura's AI included: no key, no setup",
      ],
    },
    {
      num: "02",
      tag: "Pay per application",
      accent: "pink" as const,
      name: "Laura applies with you",
      blurb: "Everything for one call, from reading it to an application ready to send. You submit it.",
      price: 1,
      per: "application",
      periodLabel: "10 for $10 · 30 for $25 · 50 for $40 · 100 for $75 · any number · never expire",
      cta: "Start free",
      href: "/sign-up",
      featured: true,
      points: [
        "Laura reads the call, its documents and its form",
        "Answers drafted from your statement and past work",
        "The works vote picks which works to send",
        "Documents prepared and attached",
        "You check every answer and submit it yourself",
        "Working on the same call again is free",
      ],
    },
  ],
  ledger: [
    {
      group: "Work & Materials",
      rows: [
        { label: "Artwork inventory & dossiers", value: "Free" },
        { label: "Statement, bio & CV versions", value: "Free" },
        { label: "Full data export & ownership", value: "Free" },
      ],
    },
    {
      group: "Opportunity Discovery & Research",
      rows: [
        { label: "Open-call, grant & residency catalogue", value: "Free" },
        { label: "Practice fit score & eligibility breakdown", value: "Free" },
        { label: "Daily web research", value: "Free, on Laura's AI" },
        { label: "Source-page & PDF verification", value: "Free" },
      ],
    },
    {
      group: "Applications & Relationships",
      rows: [
        { label: "Laura reads the call and drafts your answers", value: "$1 per call" },
        { label: "Works vote and documents", value: "Included in that $1" },
        { label: "Dedicated application inbox", value: "Free" },
        { label: "Curators, institutions & venues directory", value: "Free" },
      ],
    },
  ],
  benchmarks: [
    { item: "Typical inventory software (Artwork Archive / Valise Pro)", cost: "$108–$252 / yr", note: "Inventory only; no open-call research or application packets" },
    { item: "Open-call directories (ArtConnect + Artenda)", cost: "$96–$120 / yr", note: "Static listing boards; no studio work library" },
    { item: "AI opportunity matcher (ArtistTracker / Sketchar)", cost: "$120–$300 / yr", note: "Matching only; no curator directory or application inbox" },
    { item: "Laura", cost: "$1 per application", note: "Finding, fit and calendar free. Pay only in the months you apply." },
  ],
} as const;

/** Pricing page questions (pricing.tsx PRICING_FAQ): five pricing answers, then three from the landing. */
export const PRICING_FAQ: [string, string][] = [
  ["Is there a subscription?", "No. Finding and checking calls is free. You pay $1 per application, in packs of 10 for $10, 30 for $25, 50 for $40 or 100 for $75, or any number at the price of the biggest pack it reaches. Applications never expire. Your first 3 are free. Stripe handles the checkout and any sales tax or VAT."],
  ["What counts as one application?", "Everything Laura does for one call: she reads it, drafts your answers, runs the works vote and prepares your documents. You check it and submit it yourself. Working on the same call again costs nothing."],
  ["Do I need my own AI key?", "No. Laura's AI is included. It runs your research, fit checks and chat every month, and each application you buy adds a little more."],
  ["I bought Laura for life. What changes?", "Nothing. Your applications are unlimited and everything you had stays."],
  ["What happens to my work if I stop using Laura?", "It stays yours. You can export your works, CV, statements and application packets at any time."],
  ...FAQ.items.slice(2, 5),
];

/** Terms of service (app/terms/page.tsx). */
export const TERMS = {
  updated: "1 December 2026",
  sections: [
    { title: "Who we are", body: ["Laura is a product of Genieart, Inc., a Delaware corporation (\"we\", \"us\"). These terms cover asklaura.work, the Laura studio and Laura's social media accounts. By creating an account or buying Laura you agree to them."] },
    { title: "What Laura does", body: ["Laura finds open calls, grants, residencies and similar opportunities, checks whether you are likely to qualify, and drafts applications from the material you give her. You review every draft and you submit it yourself. Laura never submits an application, signs anything or pays a fee on your behalf.", "Call details come from the organisers and can change. Always check the deadline, eligibility and rules on the organiser's own page before you apply. Laura's fit checks and labels (for example \"helps EB-1\") are guidance, not legal, immigration or financial advice, and we can't promise any result."] },
    { title: "Your account", body: ["Keep your login to yourself and tell us if you think someone else is using it. One account is for one artist or studio. You are responsible for what happens in your account."] },
    { title: "Payment", body: ["Laura is sold as a one-time purchase at the price shown at checkout. It gives you access to Laura and its updates for as long as we run the product. Payments are processed by Stripe; taxes are added where they apply.", "Laura Credits are prepaid and are used up by AI work done on Laura's own AI account, at the provider's cost plus 20%. Credits have no cash value and can't be transferred.", "All sales are final. We don't offer refunds, except where the law requires one."] },
    { title: "Your own AI", body: ["You can connect your own AI provider with an API key. That provider's terms and charges apply to what it does for you, and you pay it directly."] },
    { title: "Your work and data", body: ["You keep all rights to your artworks, texts and files. You let us store and process them only to run Laura for you, including sending the parts a task needs to the AI provider that does it. We don't sell your data. How we handle it is described on the Your data page."] },
    { title: "Fair use", body: ["Don't use Laura to break the law or anyone's rights, to send spam, to submit work that isn't yours, or to scrape, overload or resell the service. We may suspend an account that does."] },
    { title: "Laura on social media", body: ["Laura's accounts on Instagram, Threads, TikTok, X, LinkedIn and Facebook post open calls and tips for artists. We publish to them through the platforms' official tools and only to accounts we own. Following or messaging those accounts is covered by each platform's own terms."] },
    { title: "Changes and ending", body: ["We improve Laura often, so features change. If we change these terms in a way that matters, we'll show it here with a new date. You can delete your account at any time in Settings."] },
    { title: "Liability", body: ["Laura is provided as it is. To the extent the law allows, we aren't liable for missed deadlines, rejected applications or indirect losses, and our total liability is limited to what you paid us in the twelve months before the claim. These terms are governed by the laws of the State of Delaware, USA."] },
    { title: "Contact", body: ["Questions about these terms: hey@orkhan.art."] },
  ],
};

/** Your data (app/privacy/page.tsx). */
export const PRIVACY = {
  lead: "Laura is in early development. This page explains how the current artist studio handles your information.",
  sections: [
    { title: "Your artist studio", body: ["Your account, artist details, statements, CV entries, works, drafts and preferences are stored by the service. Uploaded files are stored on the server, rather than only on your device. Birth date and citizenship help describe eligibility; they are not a public artist profile."] },
    { title: "Optional connected services", body: ["When you use a Grok tool, relevant artist materials and opportunity information are sent to xAI to produce the reply. Image analysis includes the selected image. Connecting Grok stores a credential for that connection. Email delivery uses a configured mail provider when available.", "You can use manual drafts without connecting Grok. Disconnect the service and change notification preferences in Settings."] },
    { title: "How we learn what to improve", body: ["We measure how Laura is used so we can fix what is confusing: which pages are opened, which buttons are clicked, where errors happen and how fast pages load. We also keep recordings of sessions in the app to see where people get stuck. What you type into fields is hidden in those recordings. For signed-in visits, these records are linked to your account.", "We use PostHog for this. We may also use Google Analytics, Microsoft Clarity and the Meta pixel to see how visitors find Laura and to measure our ads. These services set cookies or similar storage in your browser. Blocking them in your browser does not stop Laura from working."] },
    { title: "Control and deletion", body: ["You can edit your Artist Profile, remove works and delete your account in Settings. Account deletion removes its associated profile records and uploaded files from the active application. This does not promise erasure of separate infrastructure backups or third-party records."] },
    { title: "Samples and operational records", body: ["Sample workspaces contain illustrative data. Their actions do not send applications or messages. The service records operational activity and AI usage to support the app; staff administration is separate from an artist account."] },
  ],
  company: "Laura is a product of Genieart, Inc., which operates the service and handles payments.",
};
