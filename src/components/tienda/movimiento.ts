import { flushSync } from "react-dom";

const calmado = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Anima un cambio con View Transitions. Si el navegador no las tiene o la persona
 * pidió menos movimiento, el cambio es inmediato.
 * `tipo` queda en <html data-transicion> para que el CSS sepa qué se está moviendo.
 */
export function conTransicion(tipo: "ficha" | "rejilla", cambio: () => void) {
  if (!document.startViewTransition || calmado()) return cambio();
  const raiz = document.documentElement;
  raiz.dataset.transicion = tipo;
  const transicion = document.startViewTransition(() => flushSync(cambio));
  // Si una transición nueva interrumpe a otra, la promesa de la anterior se rechaza.
  transicion.ready.catch(() => {});
  transicion.finished.finally(() => {
    if (raiz.dataset.transicion === tipo) delete raiz.dataset.transicion;
  });
}

/** Una copia pequeña de la foto vuela hasta la bolsa, para que se vea a dónde fue. */
export function volarALaBolsa(foto: HTMLImageElement | null, bolsa: HTMLElement | null) {
  if (!foto || !bolsa || calmado()) return;
  const desde = foto.getBoundingClientRect();
  const hasta = bolsa.getBoundingClientRect();
  const copia = foto.cloneNode() as HTMLImageElement;
  copia.removeAttribute("loading");
  copia.alt = "";
  copia.className = "t-vuelo";
  Object.assign(copia.style, {
    left: `${desde.left}px`,
    top: `${desde.top}px`,
    width: `${desde.width}px`,
    height: `${desde.height}px`,
    viewTransitionName: "",
  });
  document.body.append(copia);
  const x = hasta.left + hasta.width / 2 - (desde.left + desde.width / 2);
  const y = hasta.top + hasta.height / 2 - (desde.top + desde.height / 2);
  const vuelo = copia.animate(
    [
      { translate: "0 0", scale: 1, opacity: 0.95 },
      { translate: `${x * 0.35}px ${y * 0.2}px`, scale: 0.55, opacity: 1, offset: 0.35 },
      { translate: `${x}px ${y}px`, scale: 0.08, opacity: 0.4 },
    ],
    { duration: 650, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
  );
  vuelo.finished.finally(() => copia.remove());
}
