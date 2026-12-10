/**
 * Laura landing motion (Astro rebuild, 10 Dec 2026).
 *
 * One vocabulary for the whole page, so it reads calm rather than busy:
 *  - ease: expo.out / power3.out only (no bounce, no overshoot);
 *  - headings rise line by line out of a mask (flat, no 3D tilt);
 *  - cards open with a clip-path wipe while the drawing inside settles from a slight zoom;
 *  - How it works is pinned, and each step's close-up is built by the scroll itself (scrubbed),
 *    then held, then handed over to the next one — slow enough to watch every part arrive;
 *  - the blue footer comes up as a rounded sheet that flattens as it fills the screen.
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
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("reduce");
const OUT = "expo.out";
const $ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = root) => Array.from(scope.querySelectorAll<T>(sel));

/* ------------------------------------------------------------------ smooth scroll */
let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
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
  calls();
  features();
  quote();
  pricing();
  faq();
  footer();
  risers();
  pointer();
}

/* ------------------------------------------------------------------ hero intro */
function intro() {
  // Inner pages have no hero: only the nav settles in, and the page is ready at once.
  if (!root.querySelector("[data-hero]")) {
    root.classList.add("is-ready");
    gsap.from("[data-nav] > *", { y: -24, autoAlpha: 0, duration: 1, stagger: 0.08, ease: OUT });
    gsap.from("[data-page-head] > *", { y: 40, autoAlpha: 0, duration: 1.2, stagger: 0.08, ease: OUT, delay: 0.15 });
    return;
  }
  const lines = $("[data-hero-line]");
  const split = SplitText.create(lines, { type: "chars", mask: "chars" });
  const tl = gsap.timeline({ defaults: { ease: OUT }, onStart: () => root.classList.add("is-ready") });
  tl.from(split.chars, { yPercent: 115, duration: 1.4, stagger: { each: 0.035, from: "start" } })
    .from("[data-laura]", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0.2)
    .from("[data-laura] img", { yPercent: 18, scale: 1.08, duration: 1.8 }, 0.2)
    .from("[data-pop]", { y: 24, scale: 0.85, autoAlpha: 0, filter: "blur(8px)", duration: 1.1, stagger: 0.12 }, 0.9)
    .from("[data-bands] [data-band]", { yPercent: 160, duration: 1.4, stagger: 0.12, ease: "expo.out" }, 0.7)
    .from("[data-nav] > *", { y: -24, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.5);
  // Laura's gentle sway on the stool: the one idle loop on the page.
  gsap.fromTo("[data-laura] img", { rotation: -0.8 }, { rotation: 0.8, transformOrigin: "50% 100%", duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.8 });
}

/* Hero scroll-out: the headline drifts back while Laura comes forward, then the bands pass over both. */
function heroScroll() {
  if (!root.querySelector("[data-hero]")) return;
  const st = { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true };
  gsap.to("[data-hero-head] .l-hero__title", { yPercent: 28, scale: 0.94, ease: "none", scrollTrigger: st });
  gsap.to("[data-laura]", { yPercent: -10, ease: "none", scrollTrigger: st });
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

/* ------------------------------------------------------------------ headings: lines rise out of a mask */
function headings() {
  $("[data-heading]").forEach((h) => {
    SplitText.create(h, {
      type: "lines", mask: "lines", autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.5, stagger: 0.12, ease: OUT,
        scrollTrigger: { trigger: h, start: "top 86%", once: true },
      }),
    });
  });
}

/* ------------------------------------------------------------------ cards: wipe open, drawing settles */
function cards() {
  ["[data-jobs]", "[data-audience]"].forEach((sec) => {
    const items = $(`${sec} [data-card]`);
    ScrollTrigger.batch(items, {
      start: "top 88%", once: true,
      onEnter: (batch) => {
        const tl = gsap.timeline();
        tl.fromTo(batch, { clipPath: "inset(12% 6% 0% 6% round 28px)", y: 60, autoAlpha: 0 },
          { clipPath: "inset(0% 0% 0% 0% round 14px)", y: 0, autoAlpha: 1, duration: 1.4, stagger: 0.12, ease: OUT, clearProps: "clipPath,transform" }, 0);
        tl.from(batch.map((b) => b.querySelector("[data-card-art] img")), { scale: 1.12, transformOrigin: "50% 100%", duration: 1.8, stagger: 0.12, ease: OUT }, 0);
        tl.from(batch.map((b) => b.querySelectorAll("h3, p, .l-job__num")), { y: 24, autoAlpha: 0, duration: 1, stagger: 0.04, ease: OUT }, 0.25);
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

/* ------------------------------------------------------------------ How it works */
/** One timeline per close-up, built from its data-a parts in --d order. Duration is in "sequence units". */
function artTimeline(art: Element) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: OUT, duration: 1 } });
  const at = (el: HTMLElement) => Number(getComputedStyle(el).getPropertyValue("--d") || 0) * 0.45;
  art.querySelectorAll<HTMLElement>("[data-a]").forEach((el) => {
    const kind = el.dataset.a;
    const t = at(el);
    switch (kind) {
      case "in": tl.from(el, { y: 28, autoAlpha: 0, filter: "blur(6px)" }, t); break;
      case "pop": tl.from(el, { scale: 0.86, autoAlpha: 0, y: 12 }, t); break;
      case "slide": tl.from(el, { x: -32, autoAlpha: 0 }, t); break;
      case "tick":
        tl.from(el, { x: -20, autoAlpha: 0 }, t);
        tl.from(el.querySelector(".l-art__check"), { scale: 0, rotation: -45, duration: 0.6 }, t + 0.25);
        break;
      case "fill": tl.from(el, { scaleX: 0, transformOrigin: "left center", duration: 1.4, ease: "power2.inOut" }, t); break;
      case "toast": tl.from(el, { x: 40, y: -20, autoAlpha: 0, scale: 0.94 }, t); break;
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

function setupTour() {
  const section = root.querySelector<HTMLElement>("[data-tour]");
  if (!section) return;
  const pin = section.querySelector<HTMLElement>("[data-tour-pin]")!;
  const screens = $("[data-screen]", section);
  const captions = $("[data-caption]", section);
  const counter = section.querySelector<HTMLElement>("[data-tour-count]");
  const n = screens.length;
  const mm = gsap.matchMedia();

  mm.add("(min-width: 900px)", () => {
    const arts = screens.map((s) => artTimeline(s.querySelector(".l-art")!));
    const setActive = (i: number) => {
      section.dataset.tourActive = String(i);
      if (counter) counter.textContent = String(i + 1).padStart(2, "0");
    };
    gsap.set(screens, { autoAlpha: 0 });
    gsap.set(screens[0], { autoAlpha: 1 });

    if (reduce) {
      arts.forEach((a) => a.progress(1));
      ScrollTrigger.create({
        trigger: pin, start: "top top", end: () => `+=${innerHeight * n}`, pin, pinSpacing: true,
        onUpdate: (self) => {
          const i = Math.min(n - 1, Math.floor(self.progress * n));
          if (String(i) !== section.dataset.tourActive) { gsap.set(screens, { autoAlpha: 0 }); gsap.set(screens[i], { autoAlpha: 1 }); setActive(i); }
        },
      });
      return;
    }

    /* Per step: build (scrubbed) 0–0.62, hold 0.62–0.84, hand over 0.84–1. Each step is ~1.25 screens of scroll. */
    const master = gsap.timeline({ defaults: { ease: "none" } });
    const BUILD = 0.62, HOLD = 0.22, OUTRO = 0.16;
    const snaps: number[] = [];
    screens.forEach((screen, i) => {
      const start = i;
      const art = arts[i];
      master.add(gsap.to(art, { progress: 1, duration: BUILD, ease: "none" }), start);
      const bar = captions[i].querySelector(".l-tour__progress");
      master.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none", immediateRender: false }, start);
      master.call(() => setActive(i), [], start + 0.001);
      snaps.push((start + BUILD + HOLD / 2) / n);
      if (i < n - 1) {
        const next = screens[i + 1];
        master.to(screen, { autoAlpha: 0, yPercent: -8, scale: 0.96, filter: "blur(10px)", duration: OUTRO, ease: "power2.in" }, start + BUILD + HOLD);
        master.fromTo(next, { autoAlpha: 0, yPercent: 10, scale: 1.02, filter: "blur(10px)" }, { autoAlpha: 1, yPercent: 0, scale: 1, filter: "blur(0px)", duration: OUTRO, ease: "power2.out", immediateRender: false }, start + BUILD + HOLD + OUTRO * 0.4);
        master.call(() => setActive(i + 1), [], start + 1 - 0.001);
      }
    });
    // A last call so the reverse direction also restores step 0.
    master.call(() => setActive(0), [], 0);

    // The pin holds the stage for ~1.25 screens per step. The scrubbed story starts a little earlier (LEAD screens
    // before the pin), so the first close-up is already building while the section slides into place.
    const LEAD = 0.6;
    ScrollTrigger.create({ trigger: pin, start: "top top", end: () => `+=${innerHeight * 1.25 * n}`, pin, anticipatePin: 1, invalidateOnRefresh: true });
    ScrollTrigger.create({
      animation: master,
      trigger: pin,
      start: () => `top ${LEAD * 100}%`,
      end: () => `+=${innerHeight * (LEAD + 1.25 * n)}`,
      scrub: 0.8,
      invalidateOnRefresh: true,
      snap: {
        // Settle on a finished picture between steps; leave the run-in and the run-out free.
        snapTo: (p: number) => (p < snaps[0] || p > snaps[snaps.length - 1] ? p : gsap.utils.snap(snaps, p)), duration: { min: 0.3, max: 0.9 }, delay: 0.15, ease: "power2.inOut", directional: false, inertia: false },
      onUpdate: (self) => {
        // Map the master time back to a step for the captions, both ways.
        const i = Math.min(n - 1, Math.floor(self.progress * n + 0.0001));
        if (String(i) !== section.dataset.tourActive) setActive(i);
      },
    });
    // The stage leans in slightly as the pin begins.
    gsap.from("[data-tour-stage]", { y: 80, scale: 0.94, autoAlpha: 0, duration: 1.4, ease: OUT, scrollTrigger: { trigger: section, start: "top 80%", once: true } });
    gsap.from(captions, { y: 30, autoAlpha: 0, duration: 1, stagger: 0.08, ease: OUT, clearProps: "opacity,visibility,transform", scrollTrigger: { trigger: section, start: "top 70%", once: true } });
  });

  mm.add("(max-width: 899px)", () => {
    const shots = $("[data-mobile-shot]", section);
    shots.forEach((shot) => {
      const art = shot.querySelector(".l-art")!;
      if (reduce) return;
      const tl = artTimeline(art);
      tl.timeScale(1.6);
      ScrollTrigger.create({ trigger: shot, start: "top 75%", once: true, onEnter: () => tl.play() });
      gsap.from(shot, { clipPath: "inset(10% 8% 10% 8% round 24px)", scale: 0.96, duration: 1.2, ease: OUT, scrollTrigger: { trigger: shot, start: "top 90%", once: true }, clearProps: "clipPath,transform" });
    });
  });
}

/* ------------------------------------------------------------------ calls: pinned sideways run, cards ride a wave */
function calls() {
  const mm = gsap.matchMedia();
  const track = root.querySelector<HTMLElement>("[data-calls-track]");
  if (!track) return;
  const cardsEls = $("[data-call]");
  mm.add("(min-width: 900px)", () => {
    const distance = () => Math.max(0, track.scrollWidth - (track.parentElement?.clientWidth ?? innerWidth));
    const run = gsap.to(track, {
      x: () => -distance(), ease: "none",
      scrollTrigger: { trigger: "[data-calls-pin]", start: "top top", end: () => `+=${distance() * 1.1}`, pin: true, scrub: 0.9, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    // Each card lifts as it passes the middle of the screen, so the row reads as a wave, not a conveyor.
    cardsEls.forEach((card) => {
      gsap.fromTo(card, { y: 40, rotate: 1.5 }, {
        keyframes: [{ y: -8, rotate: 0, ease: "power2.out" }, { y: 40, rotate: -1.5, ease: "power2.in" }],
        ease: "none",
        scrollTrigger: { trigger: card, containerAnimation: run, start: "left right", end: "right left", scrub: true },
      });
    });
    // Laura walks in from the right as the row reaches her (no fade, so she is whole when the run ends).
    gsap.from("[data-calls-laura] img", { xPercent: 40, ease: "none", scrollTrigger: { trigger: "[data-calls-laura]", containerAnimation: run, start: "left right", end: "left 75%", scrub: true } });
  });
  mm.add("(max-width: 899px)", () => {
    gsap.from(cardsEls, { x: 60, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: OUT, scrollTrigger: { trigger: "[data-calls]", start: "top 70%", once: true } });
  });
  // Days left count up when a card is first seen.
  $("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count);
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: "[data-calls]", start: "top 60%", once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", delay: 0.2, onUpdate: () => { el.textContent = String(Math.round(o.v)); } }),
    });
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
  ScrollTrigger.batch(items, {
    start: "top 88%", once: true,
    onEnter: (batch) => {
      const tl = gsap.timeline();
      tl.from(batch, { y: 50, autoAlpha: 0, duration: 1.2, stagger: 0.1, ease: OUT, clearProps: "transform" }, 0);
      batch.forEach((item, i) => tl.to(item.querySelectorAll("[data-icon] > *"), { strokeDashoffset: 0, duration: 1.4, stagger: 0.12, ease: "power2.inOut" }, 0.2 + i * 0.1));
    },
  });
}

/* ------------------------------------------------------------------ quote: words come up and fill blue with the scroll */
function quote() {
  const el = root.querySelector<HTMLElement>("[data-words]");
  if (!el) return;
  const words = SplitText.create(el, { type: "words" }).words;
  const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-manifesto]", start: "top 70%", end: "bottom 75%", scrub: 0.6 } });
  tl.fromTo(words, { color: "rgba(20, 60, 250, 0.14)", y: 18, filter: "blur(4px)" },
    { color: "rgba(20, 60, 250, 1)", y: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.1, ease: "power1.out" }, 0);
  gsap.from("[data-peek]", { xPercent: 60, rotation: 6, duration: 1.6, ease: OUT, scrollTrigger: { trigger: "[data-manifesto]", start: "top 50%", once: true } });
}

/* ------------------------------------------------------------------ pricing: cards rise, the list ticks in */
function pricing() {
  const cardsEls = $("[data-price-card]");
  gsap.from(cardsEls, {
    y: 60, autoAlpha: 0,
    duration: 1.5, stagger: 0.14, ease: OUT, clearProps: "transform",
    scrollTrigger: { trigger: "[data-pricing] .l-pricing__grid", start: "top 85%", once: true },
  });
  cardsEls.forEach((card) => {
    gsap.from(card.querySelectorAll("[data-price-point]"), { x: -16, autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: OUT, scrollTrigger: { trigger: card, start: "top 65%", once: true } });
  });
}

/* ------------------------------------------------------------------ FAQ: the conversation arrives message by message */
function faq() {
  const items = $("[data-chat-item]");
  gsap.from(items, { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.09, ease: OUT, clearProps: "transform", scrollTrigger: { trigger: "[data-chat]", start: "top 80%", once: true } });
  gsap.from("[data-faq-laura]", { yPercent: 40, autoAlpha: 0, duration: 1.4, ease: OUT, scrollTrigger: { trigger: "[data-faq-laura]", start: "top 95%", once: true } });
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
  const letters = $<SVGTSpanElement>("[data-footer-word] tspan");
  gsap.set(letters, { attr: { y: 700 } });
  gsap.to(letters, { attr: { y: 344 }, duration: 1.4, stagger: 0.07, ease: OUT, scrollTrigger: { trigger: "[data-footer-word]", start: "top 98%", once: true } });
  gsap.from("[data-footer-laura]", { yPercent: 40, autoAlpha: 0, duration: 1.4, ease: OUT, delay: 0.4, scrollTrigger: { trigger: "[data-footer-word]", start: "top 98%", once: true } });
}

/* ------------------------------------------------------------------ everything else fades up a short way */
function risers() {
  const els = $("[data-rise]");
  gsap.set(els, { autoAlpha: 0, y: 24 });
  ScrollTrigger.batch(els, {
    start: "top 94%", once: true,
    onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.06, ease: OUT, clearProps: "opacity,visibility,transform" }),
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
