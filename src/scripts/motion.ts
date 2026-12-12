/**
 * Laura landing motion (Astro rebuild, 10 Dec 2026).
 *
 * One bouncy vocabulary for the whole page (pass 10, after mindmarket.com): things don't fade in, they land.
 *  - SPRING (back.out) for anything that arrives: words, cards, tickets, bubbles; it overshoots once and settles;
 *  - SLAP (elastic.out) for small marks that get stuck on: stickers, stamps, doodles, icon discs;
 *  - entrances start tipped and a little small, so every landing has a twist as well as a rise;
 *  - buttons are magnetic and spring back; hovers in CSS use a spring curve (motion.css, --spring).
 *
 * prefers-reduced-motion: no smooth scroll, no entrances; How it works still switches steps
 * (it is the content) but shows each picture finished.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.getElementById("laura")!;
// `?reduce` previews the reduced-motion path without changing the OS setting.
ScrollTrigger.config({ ignoreMobileResize: true });
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("reduce");

/* ScrollTrigger's `once` kills a trigger the moment its end is reached, and when that happens inside a refresh
   (rotating a phone, resizing a window) GSAP is walking its trigger list and trips over the hole ("reading 'end'").
   So nothing here uses `once`: tweens play and never reverse, callbacks run only the first time. */
const first = <A extends unknown[]>(fn: (...a: A) => void) => { let done = false; return (...a: A) => { if (done) return; done = true; fn(...a); }; };
const played = new WeakSet<Element>();
const fresh = (all: Element[]) => all.filter((el) => (played.has(el) ? false : (played.add(el), true)));
const OUT = "expo.out";
/**
 * CALM (11 Dec, 19:28): a quieter cut of the same motion, to try how the site feels with fewer micro-animations.
 * Set to false to bring the full bouncy set back. With CALM on: things still rise in, with a light settle instead of
 * a bounce; no random twists, no elastic slaps on stickers/stamps/icons, no idle sways, no magnetic buttons, and the
 * small extras (heading scribbles popping, icon discs, price tags, chat bubbles scaling) simply fade in with their block.
 */
const CALM = true;
const W = CALM ? 0 : 1; // how much random twist entrances get
const SPRING = CALM ? "back.out(1.15)" : "back.out(1.7)";
const SPRING_BIG = CALM ? "back.out(1.2)" : "back.out(1.9)";
const SLAP = CALM ? "back.out(1.3)" : "elastic.out(1, 0.5)";
const tip = () => gsap.utils.random(-10, 10) * W;
const rnd = (a: number) => () => gsap.utils.random(-a, a) * W;
const $ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = root) => Array.from(scope.querySelectorAll<T>(sel));

/* ------------------------------------------------------------------ smooth scroll */
let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  (window as unknown as { lenis: Lenis }).lenis = lenis; // ui.ts holds the FAQ in place through it
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
root.addEventListener("click", (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const target = document.querySelector(a.getAttribute("href")!);
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target as HTMLElement, { offset: -24, duration: 1.6 });
  else target.scrollIntoView();
});

/* ------------------------------------------------------------------ page chrome: progress line, nav */
const bar = root.querySelector<HTMLElement>("[data-progress]");
if (bar) gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

const nav = root.querySelector<HTMLElement>("[data-nav]")!;
ScrollTrigger.create({
  start: 120, end: "max",
  onUpdate: (self) => nav.classList.toggle("is-hidden", self.direction === 1 && self.scroll() > 400),
  onLeaveBack: () => nav.classList.remove("is-hidden"),
});
ScrollTrigger.create({ trigger: "[data-footer]", start: "top 64px", end: "bottom top", toggleClass: { targets: nav, className: "l-nav--on-blue" } });

/* ------------------------------------------------------------------ CTA: the label rolls up on hover (CSS), ready after split */
root.classList.add("has-roll");
scrollbar();

if (reduce) {
  root.classList.add("is-ready", "is-reduced");
  setupTour();
} else {
  intro();
  heroScroll();
  bands();
  headings();
  cards();
  setupTour();
  audienceRun();
  calls();
  features();
  quote();
  pricing();
  faq();
  footer();
  risers();
  pointer();
  if (!CALM) magnets();
}

/* ------------------------------------------------------------------ hero intro */
function intro() {
  // Inner pages have no hero: only the nav settles in, and the page is ready at once.
  if (!root.querySelector("[data-hero]")) {
    root.classList.add("is-ready");
    gsap.from("[data-nav] > *", { y: -24, autoAlpha: 0, duration: 1, stagger: 0.08, ease: OUT, clearProps: "transform,opacity,visibility" });
    gsap.from("[data-page-head] > *", { y: 40, autoAlpha: 0, duration: 1.2, stagger: 0.08, ease: OUT, delay: 0.15 });
    return;
  }
  const lines = $("[data-hero-line]");
  // Where the first letter of each line sits in the finished title (the glyph, not the line box).
  const glyphTop = (line: Element) => {
    const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walk.nextNode()) && !node.textContent?.trim());
    if (!node) return 0;
    const range = document.createRange();
    const at = node.textContent!.search(/\S/);
    range.setStart(node, at); range.setEnd(node, at + 1);
    return range.getBoundingClientRect().top;
  };
  const natural = lines.map(glyphTop);
  const split = SplitText.create(lines, { type: "chars", mask: "chars" });
  // Letters in their masks sit on a slightly different baseline than plain text (the sticker in line 2 shifts it
  // most), so a line would drop into place when the split is undone. Each line is nudged to its final spot first.
  const nudge = lines.map((line, i) => natural[i]! - glyphTop(line));
  lines.forEach((line, i) => { if (Math.abs(nudge[i]!) > 0.5) gsap.set(line, { position: "relative", top: nudge[i] }); });
  const settle = () => { split.revert(); gsap.set(lines, { clearProps: "position,top" }); };
  // When the letters have landed, the split is undone: each letter sat in its own clipping mask, which shaved the
  // overhang off round letters (the S of FINDS) once they were at rest.
  const tl = gsap.timeline({ defaults: { ease: OUT }, onStart: () => root.classList.add("is-ready"), onComplete: settle });
  tl.from(split.chars, { yPercent: 120, rotate: rnd(25), duration: 1.1, stagger: { each: 0.03, from: "start" }, ease: SPRING_BIG })
    // Laura pops up from below the screen edge, overshoots a little and settles, then waves.
    // (on the image, not the wrapper: the wrapper belongs to the scroll drift, two tweens on one element fought)
    .from("[data-laura] img", { yPercent: 55, rotate: 8, duration: 1.5, ease: "back.out(1.3)" }, 0.25)
    // The sticker is slapped on once its letters are up: it lands from a little above the page, no bounce.
    .from("[data-hero] [data-doodle]", CALM ? { autoAlpha: 0, duration: 0.8, stagger: 0.1 } : { scale: 0, rotate: -160, duration: 1.4, stagger: 0.1, ease: SLAP }, 1.1)
    .from("[data-sticker]", { scale: CALM ? 1.15 : 1.8, rotate: -14 * W, autoAlpha: 0, duration: CALM ? 0.8 : 1.3, ease: SLAP }, 1.0)
    .from("[data-pop]", CALM ? { y: 16, autoAlpha: 0, duration: 0.9, stagger: 0.1 } : { y: -70, rotate: rnd(28), scale: 0.6, autoAlpha: 0, duration: 1.5, stagger: 0.12, ease: SLAP }, 0.9)
    .from("[data-bands] [data-band]", { yPercent: 160, duration: 1.4, stagger: 0.12, ease: "expo.out" }, 0.7)
    // clearProps: a transform left on the nav's children would become the containing block of the phone menu's
    // fixed sheet and backdrop, pinning them to the nav instead of the screen.
    .from("[data-nav] > *", { y: -24, autoAlpha: 0, duration: 1, stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0.5);
  // Laura's gentle sway on the stool: the one idle loop on the page.
  if (!CALM) gsap.fromTo("[data-laura] img", { rotation: -1.4 }, { rotation: 1.4, transformOrigin: "50% 100%", duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.8 });
}

/* Hero scroll-out: the headline drifts back while Laura comes forward, then the bands pass over both. */
function heroScroll() {
  if (!root.querySelector("[data-hero]")) return;
  const st = { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true };
  // Phones only move the title: scaling a line of type every frame makes Safari redraw it, which is what stuttered.
  const small = matchMedia("(max-width: 899px)").matches;
  gsap.to("[data-hero-head] .l-hero__title", { yPercent: small ? 18 : 28, scale: small ? 1 : 0.94, ease: "none", force3D: true, scrollTrigger: st });
  gsap.to("[data-laura]", { yPercent: 12, ease: "none", force3D: true, scrollTrigger: st });
}

/* ------------------------------------------------------------------ bands */
function bands() {
  $("[data-marquee]").forEach((track) => {
    const dir = Number(track.dataset.marquee);
    const loop = gsap.fromTo(track, { xPercent: dir > 0 ? 0 : -33.333 }, { xPercent: dir > 0 ? -33.333 : 0, duration: 40, ease: "none", repeat: -1 });
    const skew = gsap.quickTo(track, "skewX", { duration: 0.6, ease: "power3.out" });
    // The lean follows the scroll speed and eases back to upright once the page stops.
    let settle: ReturnType<typeof setTimeout> | undefined;
    ScrollTrigger.create({
      trigger: track, start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        const boost = Math.min(Math.abs(v) / 300, 7);
        gsap.to(loop, { timeScale: (1 + boost) * (v < 0 ? -1 : 1), duration: 0.2, overwrite: true, onComplete: () => { gsap.to(loop, { timeScale: 1, duration: 1.4, ease: "power2.out" }); } });
        if (track.closest("[data-bands]")) {
          skew(gsap.utils.clamp(-3, 3, v / -600));
          clearTimeout(settle);
          settle = setTimeout(() => skew(0), 120);
        }
      },
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
    });
  });
}

/* ------------------------------------------------------------------ headings: words are dealt in, lines rest a touch off straight
   (the Purpose Talent approach). Each word lands from below with its own twist; the scribble pops on last. */
function headings() {
  $("[data-heading]").forEach((h) => {
    SplitText.create(h, {
      type: "lines,words", autoSplit: true,
      onSplit: (self) => {
        // Odd lines lift to the right, even lines dip, so neighbouring lines open apart instead of colliding.
        self.lines.forEach((line, i) => gsap.set(line, { rotate: i % 2 ? 0.8 : -1.4, transformOrigin: "0% 60%" }));
        const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: "top 86%", toggleActions: "play none none none" } });
        tl.from(self.words, {
          yPercent: CALM ? 60 : 110, scale: CALM ? 1 : 0.4, autoAlpha: 0, rotate: rnd(22),
          transformOrigin: "50% 100%", duration: 0.95, stagger: 0.06, ease: SPRING_BIG,
        });
        const doodles = h.querySelectorAll("[data-doodle]");
        if (doodles.length) tl.from(doodles, CALM ? { autoAlpha: 0, duration: 0.6 } : { scale: 0, rotate: -140, duration: 1.4, ease: SLAP }, "-=0.55");
        return tl;
      },
    });
  });
}

/* ------------------------------------------------------------------ cards: wipe open, drawing settles */
function cards() {
  ["[data-jobs]", "[data-audience]"].forEach((sec) => {
    const items = $(`${sec} [data-card]`);
    // Hidden from the start, so a card never shows, blinks out and comes back when its trigger fires.
    gsap.set(items, { autoAlpha: 0, y: CALM ? 70 : 170, scale: CALM ? 1 : 0.72, rotate: (i: number) => (i % 2 ? 14 : -14) * W });
    ScrollTrigger.batch(items, {
      start: "top 88%",
      onEnter: (all) => {
        const batch = fresh(all); if (!batch.length) return;
        const tl = gsap.timeline();
        tl.to(batch, { y: 0, scale: 1, rotate: 0, autoAlpha: 1, duration: 1.15, stagger: 0.11, ease: SPRING, clearProps: "transform,opacity,visibility" }, 0);
        if (!CALM) {
          tl.from(batch.map((b) => b.querySelector("[data-card-art] img")), { scale: 0.4, y: 40, transformOrigin: "50% 100%", duration: 1.3, stagger: 0.11, ease: SLAP }, 0.25);
          tl.from(batch.map((b) => b.querySelectorAll("h3, p, .l-job__num")), { y: 26, rotate: tip, autoAlpha: 0, duration: 0.8, stagger: 0.04, ease: SPRING }, 0.4);
        }
      },
    });
    // Each drawing keeps drifting gently with the scroll after it has arrived.
    if (sec === "[data-jobs]") return; // Laura stands on the card's bottom edge here, so her drawing stays put.
    items.forEach((card) => {
      const img = card.querySelector("[data-card-art] img");
      if (img) gsap.fromTo(img, { yPercent: 4 }, { yPercent: -4, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });
}

/* ------------------------------------------------------------------ built for your practice: a horizontal run, pinned on desktop */
function audienceRun() {
  const track = root.querySelector<HTMLElement>("[data-aud-track]");
  if (!track) return;
  // Every width: the section holds still and the cards run sideways with the scroll. On phones the native swipe
  // row (the no-motion fallback) is switched off while this runs; the next card peeks in from the right.
  const sec = track.closest<HTMLElement>("[data-audience]")!;
  const pinEl = sec.querySelector<HTMLElement>("[data-aud-pin]")!;
  // Very short phone screens (an SE with Safari's bars) keep the plain swipe row: the pinned section would not fit.
  gsap.matchMedia().add("(min-width: 900px), (min-height: 620px)", () => {
    sec.classList.add("is-run");
    const distance = () => Math.max(0, track.scrollWidth - (track.parentElement?.clientWidth ?? innerWidth));
    gsap.to(track, {
      x: () => -distance(), ease: "none",
      scrollTrigger: { trigger: pinEl, start: () => (innerWidth < 900 && pinEl.offsetHeight < innerHeight ? "center center" : "top top"), end: () => `+=${distance() * (innerWidth < 900 ? 1.15 : 1)}`, pin: true, scrub: innerWidth < 900 ? 0.5 : 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    return () => sec.classList.remove("is-run");
  });
}

/* ------------------------------------------------------------------ How it works */
/** One timeline per close-up, built from its data-a parts in --d order. Duration is in "sequence units". */
function artTimeline(art: Element) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: OUT, duration: 1 } });
  const at = (el: HTMLElement) => Number(getComputedStyle(el).getPropertyValue("--d") || 0) * 0.45;
  art.querySelectorAll<HTMLElement>("[data-a]").forEach((el) => {
    const kind = el.dataset.a;
    const t = at(el);
    switch (kind) {
      case "in": tl.from(el, { y: CALM ? 20 : 40, rotate: tip, scale: CALM ? 1 : 0.9, autoAlpha: 0, ease: SPRING }, t); break;
      case "pop": tl.from(el, { scale: CALM ? 0.94 : 0.5, rotate: tip, autoAlpha: 0, y: 16, ease: SPRING_BIG }, t); break;
      case "slide": tl.from(el, { x: -40, autoAlpha: 0, ease: SPRING }, t); break;
      case "tick":
        tl.from(el, { x: -24, autoAlpha: 0, ease: SPRING }, t);
        if (!CALM) tl.from(el.querySelector(".l-art__check"), { scale: 0, rotation: -90, duration: 1.1, ease: SLAP }, t + 0.2);
        break;
      case "fill": tl.from(el, { scaleX: 0, transformOrigin: "left center", duration: 1.4, ease: "power2.inOut" }, t); break;
      case "toast": tl.from(el, { x: CALM ? 30 : 60, y: CALM ? 0 : -30, rotate: 8 * W, autoAlpha: 0, scale: CALM ? 1 : 0.8, ease: SPRING_BIG }, t); break;
      case "held": tl.from(el, { y: 20, autoAlpha: 0 }, t).fromTo(el, { "--strike": 0 }, { "--strike": 1, duration: 0.8, ease: "power2.inOut" }, t + 0.5); break;
      case "flow": tl.from(el.querySelectorAll("path"), { autoAlpha: 0, scaleX: 0, transformOrigin: "left center", stagger: 0.08, duration: 0.8 }, t); break;
      case "ring": tl.fromTo(el, { strokeDasharray: "0 100" }, { strokeDasharray: "93 100", duration: 1.6, ease: "power2.out" }, t); break;
      case "count": {
        const to = Number(el.dataset.to);
        const prefix = el.textContent?.startsWith("+") ? "+" : "";
        const o = { v: 0 };
        tl.to(o, { v: to, duration: 1.4, ease: "power2.out", onUpdate: () => { el.textContent = prefix + Math.round(o.v); } }, t);
        break;
      }
    }
  });
  return tl;
}

/** How it works: a stack of colour cards (stay22). Each card sticks (CSS) and the next slides over it; here the card
 *  behind sinks back a little as it is covered, and each card's close-up builds as the card arrives. */
function setupTour() {
  const section = root.querySelector<HTMLElement>("[data-tour]");
  if (!section) return;
  const steps = $("[data-step]", section);
  const cardsEls = steps.map((s) => s.querySelector<HTMLElement>("[data-step-card]")!);
  steps.forEach((step) => {
    const art = step.querySelector(".l-art");
    if (!art) return;
    const tl = artTimeline(art);
    if (reduce) { tl.progress(1); return; }
    ScrollTrigger.create({ trigger: step, start: "top 70%", onEnter: first(() => tl.play()) });
  });
  if (reduce) return;
  // Desktop: the cards stack by CSS sticky alone. They keep their size and stay straight (11 Dec review); each one
  // just lands with a small spring as it slides over the last.
  gsap.matchMedia().add("(min-width: 900px)", () => {
    cardsEls.forEach((card, i) => {
      if (i === 0) return;
      gsap.from(card, { y: 60, ease: SPRING, duration: 1, scrollTrigger: { trigger: steps[i], start: "top 85%", toggleActions: "play none none none" } });
    });
  });
  gsap.matchMedia().add("(max-width: 899px)", () => {
    cardsEls.forEach((card) => gsap.from(card, { y: 60, autoAlpha: 0, duration: 1.1, ease: OUT, clearProps: "transform,opacity,visibility", scrollTrigger: { trigger: card, start: "top 88%", toggleActions: "play none none none" } }));
  });
}

/* ------------------------------------------------------------------ calls: tickets scroll past in a column; Laura leans in from the corner */
function calls() {
  const tickets = $("[data-call]");
  if (!tickets.length) return;
  const counted = new WeakSet<Element>();
  const countUp = (card: HTMLElement) => {
    if (counted.has(card)) return;
    counted.add(card);
    const days = card.querySelector<HTMLElement>("[data-count]");
    if (!days) return;
    const o = { v: 0 };
    gsap.to(o, { v: Number(days.dataset.count), duration: 1.4, ease: "power2.out", onUpdate: () => { days.textContent = String(Math.round(o.v)); } });
  };
  const land = (card: HTMLElement, i: number) => {
    const tl = gsap.timeline();
    tl.from(card, { y: CALM ? 60 : 140, x: (i % 2 ? 60 : -60) * W, rotate: (i % 2 ? 10 : -10) * W, scale: CALM ? 1 : 0.85, autoAlpha: 0, duration: 1.2, ease: SPRING, clearProps: "transform,opacity,visibility" });
    const stamp = card.querySelector(".l-call__stamp");
    if (stamp && !CALM) tl.from(stamp, { scale: 2.6, rotate: -40, autoAlpha: 0, duration: 1.2, ease: SLAP }, 0.55);
    countUp(card);
  };
  const laura = root.querySelector<HTMLElement>("[data-calls-laura]");
  const mm = gsap.matchMedia();

  // Desktop: the section is one screen, pinned; only the tickets column moves, 1:1 with the scroll. Each ticket
  // lands as it first shows at the bottom of the column. Laura peeks up once and stays.
  mm.add("(min-width: 1200px)", () => {
    const pin = root.querySelector<HTMLElement>("[data-calls-pin]");
    const track = root.querySelector<HTMLElement>("[data-calls-track]");
    if (!pin || !track) return;
    const win = track.parentElement!;
    const dist = () => Math.max(0, track.offsetHeight - win.clientHeight);
    const seen = new WeakSet<Element>();
    tickets.forEach((t) => gsap.set(t, { autoAlpha: 0 }));
    const check = () => tickets.forEach((card, i) => {
      if (seen.has(card) || card.getBoundingClientRect().top > innerHeight * 0.92) return;
      seen.add(card);
      gsap.set(card, { autoAlpha: 1 });
      land(card, i);
    });
    // check() runs on the tween's own updates, so it follows the smoothed column, not the raw scroll.
    gsap.to(track, {
      y: () => -dist(), ease: "none", onUpdate: check,
      scrollTrigger: { trigger: pin, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1, onRefresh: check },
    });
    ScrollTrigger.create({ trigger: pin, start: "top 70%", onEnter: check, onEnterBack: check });
    if (laura) {
      // Three separate jobs on two elements, so no two tweens fight over one property: the wrapper pops her up once,
      // the image rises from a peek to her full height over the pin (so her feet are on the page when it ends) and sways.
      const wrap = laura.parentElement!;
      gsap.from(wrap, { yPercent: 60, rotate: 10 * W, duration: CALM ? 1.2 : 1.6, ease: SLAP, scrollTrigger: { trigger: pin, start: "top 55%", toggleActions: "play none none none" } });
      gsap.fromTo(laura, { yPercent: 20 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: pin, start: "top top", end: () => `+=${dist()}`, scrub: 0.6, invalidateOnRefresh: true } });
      if (!CALM) gsap.to(laura, { rotate: -2, transformOrigin: "80% 100%", duration: 2.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    }
    return () => tickets.forEach((t) => gsap.set(t, { clearProps: "opacity,visibility" }));
  });

  // Smaller screens: a plain column; each ticket lands as it comes up.
  mm.add("(max-width: 1199px)", () => {
    tickets.forEach((t) => gsap.set(t, { autoAlpha: 0 }));
    tickets.forEach((card, i) => ScrollTrigger.create({ trigger: card, start: "top 88%", onEnter: first(() => { gsap.set(card, { autoAlpha: 1 }); land(card, i); }) }));
    return () => tickets.forEach((t) => gsap.set(t, { clearProps: "opacity,visibility" }));
  });
}

/* ------------------------------------------------------------------ features: icons draw themselves */
function features() {
  const items = $("[data-feature]");
  items.forEach((item) => {
    item.querySelectorAll<SVGGeometryElement>("[data-icon] > *").forEach((p) => {
      const len = Math.ceil(p.getTotalLength?.() ?? 200);
      p.style.strokeDasharray = String(len);
      p.style.strokeDashoffset = String(len);
    });
  });
  gsap.set(items, { autoAlpha: 0, y: CALM ? 60 : -160, x: (i: number) => ((i % 4) - 1.5) * -70 * W, rotate: rnd(30) });
  ScrollTrigger.batch(items, {
    start: "top 88%",
    onEnter: (all) => {
      const batch = fresh(all); if (!batch.length) return;
      const tl = gsap.timeline();
      tl.to(batch, { y: 0, x: 0, rotate: 0, autoAlpha: 1, duration: 1.2, stagger: 0.12, ease: SPRING, clearProps: "transform,opacity,visibility" }, 0);
      if (!CALM) tl.from(batch.map((b) => b.querySelector(".l-feature__icon")), { scale: 0, rotate: -120, duration: 1.4, stagger: 0.12, ease: SLAP }, 0.35);
      // Icons draw about 1.5x faster than before and finish one after another, not all at once.
      batch.forEach((item, i) => tl.to(item.querySelectorAll("[data-icon] > *"), { strokeDashoffset: 0, duration: 0.9, stagger: 0.08, ease: "power2.inOut" }, 0.2 + i * 0.28));
    },
  });
}

/* ------------------------------------------------------------------ quote: words come up and fill blue with the scroll */
function quote() {
  const el = root.querySelector<HTMLElement>("[data-words]");
  const sec = root.querySelector<HTMLElement>("[data-manifesto]");
  if (!el || !sec) return;
  const words = SplitText.create(el, { type: "words" }).words;
  const from = { color: "rgba(20, 60, 250, 0.14)", y: CALM ? 12 : 26, rotate: -4 * W };
  const to = { color: "rgba(20, 60, 250, 1)", y: 0, rotate: 0, ease: SPRING };
  // The words fill as the quote crosses the screen (no pin: nothing slides over it any more).
  // Fully lit by the time the quote's middle reaches the middle of the screen, well before the next section shows.
  gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", end: "center 55%", scrub: 0.5 } })
    .fromTo(words, from, { ...to, duration: 0.5, stagger: 0.1 }, 0);
  gsap.from("[data-peek]", { xPercent: 70, rotation: 18 * W, duration: CALM ? 1.2 : 1.6, ease: SLAP, scrollTrigger: { trigger: sec, start: "top 50%", toggleActions: "play none none none" } });
}

/* ------------------------------------------------------------------ pricing: cards rise, the list ticks in */
function pricing() {
  const cardsEls = $("[data-price-card]");
  const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-pricing] .l-pricing__grid", start: "top 85%", toggleActions: "play none none none" } });
  tl.from(cardsEls, { y: CALM ? 60 : 150, rotate: (i) => (i ? 6 : -6) * W, scale: CALM ? 1 : 0.88, autoAlpha: 0, duration: 1.2, stagger: 0.14, ease: SPRING, clearProps: "transform" }, 0)
  if (!CALM) {
    tl.from($("[data-pricing] .l-price-card__top .l-pill"), { scale: 0, rotate: -30, duration: 1.1, stagger: 0.14, ease: SLAP }, 0.5)
      .from($("[data-pricing] .l-price-wrap .l-price-card__amount"), { yPercent: 60, scale: 0.6, autoAlpha: 0, duration: 1.1, ease: SPRING_BIG }, 0.55)
      .from($("[data-pricing] .l-price-card__stamp"), { scale: 2.2, rotate: -35, autoAlpha: 0, duration: 1.3, ease: SLAP }, 0.7);
  }
  cardsEls.forEach((card) => {
    if (!CALM) gsap.from(card.querySelectorAll("[data-price-point]"), { x: -24, scale: 0.9, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: SPRING, scrollTrigger: { trigger: card, start: "top 65%", toggleActions: "play none none none" } });
  });
}

/* ------------------------------------------------------------------ FAQ: the conversation arrives message by message */
function faq() {
  const items = $("[data-chat-item]");
  // Bubbles pop out of their own corner, like messages arriving: questions from the right, answers from the left.
  const bubbles = items.flatMap((it) => [it.querySelector<HTMLElement>(".l-chat__a:not([hidden]) .l-chat__bubble"), it.querySelector<HTMLElement>(".l-chat__q")]).filter(Boolean) as HTMLElement[];
  bubbles.forEach((b) => gsap.set(b, { transformOrigin: b.classList.contains("l-chat__q") ? "100% 100%" : "0% 100%" }));
  gsap.from(bubbles, { scale: CALM ? 1 : 0.2, y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: SPRING_BIG, clearProps: "transform", scrollTrigger: { trigger: "[data-chat]", start: "top 80%", toggleActions: "play none none none" } });
  gsap.from("[data-faq-laura]", { yPercent: CALM ? 30 : 50, rotate: -8 * W, autoAlpha: 0, duration: CALM ? 1.1 : 1.5, ease: SLAP, scrollTrigger: { trigger: "[data-faq-laura]", start: "top 95%", toggleActions: "play none none none" } });
}

/* ------------------------------------------------------------------ footer: a blue sheet that flattens as it arrives */
function footer() {
  const f = root.querySelector<HTMLElement>("[data-footer]");
  if (!f) return;
  gsap.fromTo(f, { clipPath: "inset(0% 4% 0% 4% round 48px 48px 0px 0px)" }, {
    clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", ease: "none",
    scrollTrigger: { trigger: f, start: "top bottom", end: "top 30%", scrub: true },
  });
  gsap.fromTo(f, { backgroundPositionY: "-120px" }, { backgroundPositionY: "0px", ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom bottom", scrub: true } });
  // The ticker just runs, always (it used to share the hero bands' scroll trigger, which was measured before the
  // pinned sections above existed, so it never switched on).
  const ticker = root.querySelector<HTMLElement>("[data-footer-marquee]");
  if (ticker) gsap.fromTo(ticker, { xPercent: 0 }, { xPercent: -33.333, duration: 30, ease: "none", repeat: -1 });
  const letters = $<SVGTSpanElement>("[data-footer-word] tspan");
  gsap.set(letters, { attr: { y: 700 } });
  gsap.to(letters, { attr: { y: 344 }, duration: 1.2, stagger: 0.08, ease: "back.out(1.4)", scrollTrigger: { trigger: "[data-footer-word]", start: "top 98%", toggleActions: "play none none none" } });
  gsap.from("[data-footer-laura]", { yPercent: CALM ? 30 : 50, rotate: 10 * W, autoAlpha: 0, duration: CALM ? 1.1 : 1.6, ease: SLAP, delay: 0.5, scrollTrigger: { trigger: "[data-footer-word]", start: "top 98%", toggleActions: "play none none none" } });
}

/* ------------------------------------------------------------------ everything else fades up a short way */
function risers() {
  const els = $("[data-rise]");
  gsap.set(els, { autoAlpha: 0, y: CALM ? 20 : 40, rotate: tip, scale: CALM ? 1 : 0.92 });
  ScrollTrigger.batch(els, {
    start: "top 94%",
    onEnter: (all) => { const batch = fresh(all); if (batch.length) gsap.to(batch, { autoAlpha: 1, y: 0, rotate: 0, scale: 1, duration: 0.9, stagger: 0.07, ease: SPRING, clearProps: "opacity,visibility,transform" }); },
  });
}

/* ------------------------------------------------------------------ pointer: hero pills follow the mouse a little */
function pointer() {
  const mm = gsap.matchMedia();
  mm.add("(hover: hover) and (pointer: fine)", () => {
    const floats = $("[data-float]");
    const qs = floats.map((el, i) => ({ x: gsap.quickTo(el, "x", { duration: 1, ease: "power3.out" }), y: gsap.quickTo(el, "y", { duration: 1, ease: "power3.out" }), k: 12 + (i % 3) * 8 }));
    const laura = root.querySelector("[data-laura]");
    const lx = laura ? gsap.quickTo(laura, "x", { duration: 1.4, ease: "power3.out" }) : null;
    const move = (e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      qs.forEach((q) => { q.x(nx * q.k); q.y(ny * q.k); });
      lx?.(nx * -10);
    };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  });
}

/* ------------------------------------------------------------------ layout changes */
const refresh = () => ScrollTrigger.refresh();
addEventListener("load", refresh);
document.fonts?.ready.then(refresh);
addEventListener("laura:layout", () => requestAnimationFrame(refresh));

/* ------------------------------------------------------------------ reload keeps your place
   Lenis and the two pinned scenes (How it works, calls) break the browser's own scroll restore: it runs before the
   pin spacers exist. Save the position on leave and put it back after the triggers are measured. */
const KEY = `laura-scroll:${location.pathname}`;
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
addEventListener("pagehide", () => { try { sessionStorage.setItem(KEY, String(Math.round(scrollY))); } catch { /* storage off */ } });
addEventListener("load", () => {
  let y = 0;
  try { y = Number(sessionStorage.getItem(KEY) ?? 0); } catch { /* storage off */ }
  if (!y || location.hash) return;
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
  });
});

/* ------------------------------------------------------------------ magnets: buttons lean towards the pointer and snap back with a wobble */
function magnets() {
  gsap.matchMedia().add("(hover: hover) and (pointer: fine)", () => {
    const offs: Array<() => void> = [];
    $(".l-cta, .l-nav a, .l-nav .l-pill, .l-pricing__accordion").forEach((el) => {
      const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        // A small pull (max ~6px), so the button never slides out from under the pointer: a bigger one made the
        // hover drop and come back at the edges, which looked like flicker.
        x(gsap.utils.clamp(-6, 6, (e.clientX - (r.left + r.width / 2)) * 0.12));
        y(gsap.utils.clamp(-4, 4, (e.clientY - (r.top + r.height / 2)) * 0.15));
      };
      const leave = () => gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: SLAP, overwrite: "auto" });
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      offs.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
    });
    return () => offs.forEach((f) => f());
  });
}

/* ------------------------------------------------------------------ scrollbar: one thin overlay bar, the same with a trackpad or a mouse.
   The native bar is hidden in CSS (system.css). This one shows while the page moves or under the pointer, can be
   dragged, and a click on its track jumps there. Touch screens keep their own indicator. */
function scrollbar() {
  if (matchMedia("(hover: none)").matches) return;
  const bar = document.createElement("div");
  bar.className = "l-scrollbar";
  bar.setAttribute("aria-hidden", "true");
  const thumb = document.createElement("div");
  thumb.className = "l-scrollbar__thumb";
  bar.appendChild(thumb);
  document.body.appendChild(bar);
  const footer = document.querySelector("[data-footer]");
  const go = (y: number, smooth: boolean) => {
    if (lenis) lenis.scrollTo(y, smooth ? { duration: 0.8 } : { immediate: true });
    else scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
  };
  const geom = () => {
    const track = bar.clientHeight;
    const max = document.documentElement.scrollHeight - innerHeight;
    const th = Math.max(40, (track * innerHeight) / document.documentElement.scrollHeight);
    return { track, max, th };
  };
  const draw = () => {
    const g = geom();
    bar.style.display = g.max > 0 ? "" : "none";
    thumb.style.height = `${g.th}px`;
    thumb.style.transform = `translateY(${(g.max > 0 ? scrollY / g.max : 0) * (g.track - g.th)}px)`;
    if (footer) bar.classList.toggle("is-dark", footer.getBoundingClientRect().top < innerHeight / 2);
  };
  let hide: ReturnType<typeof setTimeout> | undefined;
  const wake = () => {
    draw();
    bar.classList.add("is-on");
    clearTimeout(hide);
    hide = setTimeout(() => bar.classList.remove("is-on"), 1200);
  };
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", draw);
  addEventListener("load", draw);
  let startY = 0, startScroll = 0, dragging = false;
  thumb.addEventListener("pointerdown", (e) => {
    dragging = true; startY = e.clientY; startScroll = scrollY;
    bar.classList.add("is-drag");
    thumb.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  thumb.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const g = geom();
    go(startScroll + (e.clientY - startY) * (g.max / Math.max(1, g.track - g.th)), false);
  });
  const end = () => { dragging = false; bar.classList.remove("is-drag"); wake(); };
  thumb.addEventListener("pointerup", end);
  thumb.addEventListener("pointercancel", end);
  bar.addEventListener("pointerdown", (e) => {
    if (e.target !== bar) return;
    const g = geom();
    const r = bar.getBoundingClientRect();
    go(((e.clientY - r.top - g.th / 2) / Math.max(1, g.track - g.th)) * g.max, true);
  });
  draw();
}
