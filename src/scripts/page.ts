/** Comportamientos pequeños de la página, sin ningún framework. */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Aparición de bloques al hacer scroll.
const revealer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.setAttribute("data-revealed", "");
      revealer.unobserve(entry.target);
    }
  },
  { rootMargin: "0px 0px -8% 0px" },
);
document.querySelectorAll("[data-reveal]").forEach((element) => revealer.observe(element));

// Menú de celular.
const header = document.querySelector<HTMLElement>("[data-header]");
const menu = document.querySelector<HTMLElement>("[data-menu]");
const menuButton = document.querySelector<HTMLButtonElement>("[data-menu-button]");

const setMenu = (open: boolean) => {
  if (!menu || !menuButton) return;
  menu.hidden = !open;
  header?.toggleAttribute("data-menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
};
menuButton?.addEventListener("click", () => setMenu(!!menu?.hidden));
menu?.addEventListener("click", (event) => {
  if ((event.target as Element).closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || menu?.hidden) return;
  setMenu(false);
  menuButton?.focus();
});
window.matchMedia("(min-width: 1101px)").addEventListener("change", () => setMenu(false));

// Píldora que sigue al cursor en el menú.
const nav = document.querySelector<HTMLElement>("[data-nav]");
nav?.querySelectorAll("a").forEach((link) => {
  const move = () => {
    nav.style.setProperty("--pill-x", `${link.offsetLeft}px`);
    nav.style.setProperty("--pill-w", `${link.offsetWidth}px`);
    nav.setAttribute("data-hover", "");
  };
  link.addEventListener("pointerenter", move);
  link.addEventListener("focus", move);
});
nav?.addEventListener("pointerleave", () => nav.removeAttribute("data-hover"));
nav?.addEventListener("focusout", () => nav.removeAttribute("data-hover"));

// La marca "viva": sus piezas se inclinan hacia el cursor.
const marks = [...document.querySelectorAll<SVGElement>("[data-alive]")];
let pointerFrame = 0;
window.addEventListener(
  "pointermove",
  (event) => {
    if (reducedMotion.matches || pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      for (const mark of marks) {
        const box = mark.getBoundingClientRect();
        const clamp = (value: number) => Math.max(-1, Math.min(1, value / 420));
        mark.style.setProperty("--look-x", `${clamp(event.clientX - box.left - box.width / 2) * 3}px`);
        mark.style.setProperty("--look-y", `${clamp(event.clientY - box.top - box.height / 2) * 2}px`);
      }
    });
  },
  { passive: true },
);

// Los botones de planes preseleccionan la opción del formulario.
document.addEventListener("click", (event) => {
  const trigger = (event.target as Element).closest<HTMLElement>("a[data-plan]");
  if (!trigger) return;
  // En los planes con cuota, el formulario recibe también la forma de pago elegida.
  const billing = trigger.closest<HTMLElement>("[data-billing]")?.dataset.billing;
  const suffix = trigger.hasAttribute("data-recurring") && billing ? ` (${billing})` : "";
  document.documentElement.dataset.plan = `${trigger.dataset.plan}${suffix}`;
  window.dispatchEvent(new Event("plan-select"));
});


// Selector mensual / anual de los planes.
const pricing = document.querySelector<HTMLElement>("[data-pricing]");
const billingButtons = pricing?.querySelectorAll<HTMLButtonElement>("[data-set-billing]");
billingButtons?.forEach((button) => {
  button.addEventListener("click", () => {
    pricing!.dataset.billing = button.dataset.setBilling;
    billingButtons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
  });
});

// Copiar colores en la guía de marca.
const copyStatus = document.querySelector<HTMLElement>("[data-copy-status]");
document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy ?? "";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      if (copyStatus) copyStatus.textContent = `No se pudo copiar. El color es ${value}.`;
      return;
    }
    button.setAttribute("data-copied", "");
    if (copyStatus) copyStatus.textContent = `${value} copiado.`;
    window.setTimeout(() => button.removeAttribute("data-copied"), 1600);
  });
});

// Cabecera, tarjetas apiladas y resplandor final.
const cards = [...document.querySelectorAll<HTMLElement>("[data-stack-card]")];
const progress = [...document.querySelectorAll<HTMLElement>("[data-progress]")];
const glow = document.querySelector<HTMLElement>("[data-glow]");
let frame = 0;

const update = () => {
  frame = 0;
  header?.toggleAttribute("data-stuck", window.scrollY > 8);

  let active = 0;
  cards.forEach((card, index) => {
    const next = cards[index + 1];
    if (!next) return;
    const box = card.getBoundingClientRect();
    const covered = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - box.top) / box.height));
    card.style.setProperty("--covered", covered.toFixed(3));
    if (covered > 0.5) active = index + 1;
  });
  progress.forEach((item, index) => item.toggleAttribute("data-active", index === active));

  if (glow) {
    const box = glow.getBoundingClientRect();
    const rise = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (window.innerHeight - box.top) / Math.max(1, box.height)));
    glow.style.setProperty("--rise", rise.toFixed(3));
  }
};
const schedule = () => {
  frame ||= requestAnimationFrame(update);
};
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule, { passive: true });
update();
