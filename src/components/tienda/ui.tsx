import { Cancel01Icon, FavouriteIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { ProductoListo } from "../../tiendas/tipos";

export function Icono({ icono, tam = 20 }: { icono: IconSvgElement; tam?: number }) {
  return <HugeiconsIcon icon={icono} size={tam} strokeWidth={1.6} aria-hidden="true" />;
}

/** Mientras una foto baja, se ve un color suave; al llegar, aparece sin saltos. */
function aparecer(img: HTMLImageElement | null) {
  if (!img || img.complete) return;
  img.classList.add("t-cargando");
  const lista = () => img.classList.remove("t-cargando");
  img.addEventListener("load", lista, { once: true });
  img.addEventListener("error", lista, { once: true });
}

export function Foto({
  producto,
  indice = 0,
  tamanos,
  prisa,
  nombre,
}: {
  /** Un producto o un plato: basta con su nombre y sus fotos. */
  producto: Pick<ProductoListo, "nombre" | "imagenes" | "foco">;
  indice?: number;
  tamanos: string;
  prisa?: boolean;
  /** Nombre de transición: la foto viaja de un lugar a otro. */
  nombre?: string;
}) {
  const imagen = producto.imagenes[indice] ?? producto.imagenes[0]!;
  return (
    <img
      ref={aparecer}
      src={imagen.src}
      srcSet={imagen.srcSet}
      sizes={tamanos}
      alt={indice ? `${producto.nombre}, foto ${indice + 1}` : producto.nombre}
      loading={prisa ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      style={{ objectPosition: indice ? undefined : producto.foco, viewTransitionName: nombre }}
    />
  );
}

export function Corazon({ producto, guardado, onCambiar }: { producto: ProductoListo; guardado: boolean; onCambiar: () => void }) {
  return (
    <button
      type="button"
      className="t-corazon"
      aria-pressed={guardado}
      aria-label={`Guardar ${producto.nombre}`}
      onClick={onCambiar}
    >
      <Icono icono={FavouriteIcon} />
    </button>
  );
}

/**
 * Ventana sobre la página con <dialog>: atrapa el foco y se cierra con Escape o tocando fuera.
 * Al cerrar conserva su contenido un instante para poder salir animada.
 */
export function Dialogo({
  abierto,
  onCerrar,
  titulo,
  clase,
  children,
}: {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  clase: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const ultimo = useRef(children);
  const [saliendo, setSaliendo] = useState(false);
  if (abierto) ultimo.current = children;

  // Antes de pintar, para que las transiciones de página vean la ventana ya abierta.
  useLayoutEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) {
      // Se olvida dónde quedó la última vez que se arrastró.
      dialogo.style.translate = "";
      dialogo.showModal();
      setSaliendo(true);
    }
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  useEffect(() => {
    if (abierto || !saliendo) return;
    const fin = window.setTimeout(() => setSaliendo(false), 260);
    return () => window.clearTimeout(fin);
  }, [abierto, saliendo]);

  // Si la foto está viajando a su tarjeta, el contenido se va en el acto: la foto no puede estar dos veces.
  const visible = abierto || (saliendo && document.documentElement.dataset.transicion !== "ficha");

  const arrastre = useRef<{ y: number; momento: number }>(undefined);

  const mover = (event: PointerEvent) => {
    if (!arrastre.current || !ref.current) return;
    ref.current.style.translate = `0 ${Math.max(0, event.clientY - arrastre.current.y)}px`;
  };

  const soltar = (event: PointerEvent) => {
    const dialogo = ref.current;
    const inicio = arrastre.current;
    if (!inicio || !dialogo) return;
    arrastre.current = undefined;
    const bajada = event.clientY - inicio.y;
    const rapida = bajada > 40 && bajada / (event.timeStamp - inicio.momento) > 0.6;
    dialogo.style.transition = "";
    if (event.type === "pointerup" && (bajada > 130 || rapida)) {
      dialogo.style.translate = "0 100%";
      onCerrar();
    } else dialogo.style.translate = "";
  };

  return (
    <dialog
      ref={ref}
      className={`t-dialogo ${clase}`}
      aria-label={titulo}
      onCancel={(event) => {
        event.preventDefault();
        onCerrar();
      }}
      onClose={() => abierto && onCerrar()}
      onClick={(event) => event.target === ref.current && onCerrar()}
    >
      {visible && (
        <div className="t-dialogo-caja">
          {/* Asa para el dedo; con teclado se cierra con el botón o con Escape. */}
          <div
            className="t-asa"
            aria-hidden="true"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              arrastre.current = { y: event.clientY, momento: event.timeStamp };
              ref.current!.style.transition = "none";
            }}
            onPointerMove={mover}
            onPointerUp={soltar}
            onPointerCancel={soltar}
          />
          <button type="button" className="t-cerrar" onClick={onCerrar} aria-label="Cerrar">
            <Icono icono={Cancel01Icon} />
          </button>
          {abierto ? children : ultimo.current}
        </div>
      )}
    </dialog>
  );
}
