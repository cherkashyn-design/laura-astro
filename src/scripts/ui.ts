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
  let timer: ReturnType<typeof setTimeout> | undefined;
  chat.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-chat-q]");
    if (!btn || btn.getAttribute("aria-expanded") === "true") return;
    chat.querySelectorAll<HTMLElement>("[data-chat-item]").forEach((item) => {
      const q = item.querySelector<HTMLButtonElement>("[data-chat-q]")!;
      const a = item.querySelector<HTMLElement>(".l-chat__a")!;
      const open = q === btn;
      item.classList.toggle("is-open", open);
      q.setAttribute("aria-expanded", String(open));
      a.hidden = !open;
      if (open) {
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
    ledger.hidden = !open;
    window.dispatchEvent(new Event("laura:layout"));
  });
}
