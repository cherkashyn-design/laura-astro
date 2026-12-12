/** Small interactions without motion libraries: burger menu, FAQ chat, pricing comparison. */
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Burger menu: <details> shuts at once, so closing plays the exit animation first (data-closing). */
const menu = document.querySelector<HTMLDetailsElement>("[data-menu]");
if (menu) {
  const shut = () => {
    if (!menu.open || menu.dataset.closing !== undefined) return;
    if (reduce()) { menu.open = false; return; }
    menu.dataset.closing = "";
    const done = () => { clearTimeout(timer); delete menu.dataset.closing; menu.open = false; };
    const timer = setTimeout(done, 400);
    menu.querySelector(".l-menu__card")?.addEventListener("animationend", done, { once: true });
  };
  menu.querySelector("summary")?.addEventListener("click", (e) => { if (menu.open) { e.preventDefault(); shut(); } });
  menu.querySelectorAll("[data-menu-close]").forEach((el) => el.addEventListener("click", shut));
  document.addEventListener("click", (e) => { if (!menu.contains(e.target as Node)) shut(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
}

/* FAQ: questions are the visitor's messages, answers Laura's replies. She takes a moment before answering. */
const chat = document.querySelector<HTMLElement>("[data-chat]");
if (chat) {
  // Chrome would also shift the page for us (scroll anchoring) and the two corrections add up; Safari has none.
  document.documentElement.style.overflowAnchor = "none";
  let timer: ReturnType<typeof setTimeout> | undefined;
  chat.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-chat-q]");
    if (!btn || btn.getAttribute("aria-expanded") === "true") return;
    // When the reply above folds away, everything under it moves up and the question you tapped slides off the top
    // (Safari has no scroll anchoring). Hold the tapped question where it was while the layout settles.
    const top0 = btn.getBoundingClientRect().top;
    const until = performance.now() + 420;
    const fix = () => {
      const d = btn.getBoundingClientRect().top - top0;
      if (Math.abs(d) <= 0.5) return;
      const lenis = (window as unknown as { lenis?: { scroll: number; scrollTo: (y: number, o: object) => void } }).lenis;
      if (lenis) lenis.scrollTo(lenis.scroll + d, { immediate: true, force: true });
      else window.scrollBy(0, d);
    };
    const hold = () => { fix(); if (performance.now() < until) requestAnimationFrame(hold); };
    requestAnimationFrame(hold);
    chat.querySelectorAll<HTMLElement>("[data-chat-item]").forEach((item) => {
      const q = item.querySelector<HTMLButtonElement>("[data-chat-q]")!;
      const a = item.querySelector<HTMLElement>(".l-chat__a")!;
      const open = q === btn;
      const wasOpen = !a.hidden;
      item.classList.toggle("is-open", open);
      q.setAttribute("aria-expanded", String(open));
      // The reply that was showing folds away (instead of vanishing), then the new one opens.
      if (!open && wasOpen && !reduce()) {
        const h = a.offsetHeight;
        a.animate([{ height: `${h}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 260, easing: "cubic-bezier(0.4, 0, 0.2, 1)" })
          .finished.then(() => { if (q.getAttribute("aria-expanded") !== "true") a.hidden = true; fix(); }).catch(() => {});
        a.style.overflow = "hidden";
        setTimeout(() => { a.style.overflow = ""; }, 300);
      } else {
        a.hidden = !open;
        fix();
      }
      if (open) {
        if (!reduce()) a.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        const bubble = a.querySelector<HTMLElement>("[data-answer]")!;
        clearTimeout(timer);
        if (reduce()) { bubble.textContent = bubble.dataset.answer!; return; }
        bubble.innerHTML = '<span class="l-typing" aria-label="Laura is typing"><i></i><i></i><i></i></span>';
        timer = setTimeout(() => {
          bubble.textContent = bubble.dataset.answer!;
          bubble.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        }, 700);
      }
    });
  });
}

/* Pricing: the comparison opens from a full-width row. */
const toggle = document.querySelector<HTMLButtonElement>("[data-ledger-toggle]");
const ledger = document.getElementById("pricing-ledger");
if (toggle && ledger) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    const settle = () => { ledger.style.overflow = ""; window.dispatchEvent(new Event("laura:layout")); };
    if (reduce()) { ledger.hidden = !open; settle(); return; }
    // Opens by unfolding to its height and closes by folding back, so the page below moves smoothly both ways.
    ledger.getAnimations().forEach((an) => an.cancel());
    ledger.style.overflow = "hidden";
    if (open) {
      ledger.hidden = false;
      const h = ledger.scrollHeight;
      ledger.animate([{ height: "0px", opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
        .finished.then(settle).catch(() => {});
    } else {
      const h = ledger.offsetHeight;
      ledger.animate([{ height: `${h}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 380, easing: "cubic-bezier(0.4, 0, 0.2, 1)" })
        .finished.then(() => { ledger.hidden = true; settle(); }).catch(() => {});
    }
  });
}
