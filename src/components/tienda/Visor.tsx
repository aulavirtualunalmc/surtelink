import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useRef, useState, type MouseEvent } from "react";
import type { ProductoListo } from "../../tiendas/tipos";
import { Icono } from "./ui";

/** Foto a pantalla completa. Un toque acerca la zona tocada para ver la tela. */
export default function Visor({ producto, inicial }: { producto: ProductoListo; inicial: number }) {
  const [foto, setFoto] = useState(inicial);
  const [cerca, setCerca] = useState(false);
  const marco = useRef<HTMLDivElement>(null);
  const total = producto.imagenes.length;
  const imagen = producto.imagenes[foto]!;

  const cambiar = (salto: number) => {
    setCerca(false);
    setFoto((actual) => (actual + salto + total) % total);
  };

  const acercar = (event: MouseEvent<HTMLImageElement>) => {
    const caja = event.currentTarget.getBoundingClientRect();
    // Posición tocada, entre 0 y 1. Con el teclado no hay posición: se usa el centro.
    const x = event.detail ? (event.clientX - caja.left) / caja.width : 0.5;
    const y = event.detail ? (event.clientY - caja.top) / caja.height : 0.5;
    setCerca(!cerca);
    if (cerca) return;
    requestAnimationFrame(() => {
      const el = marco.current;
      if (el) el.scrollTo({ left: x * el.scrollWidth - el.clientWidth / 2, top: y * el.scrollHeight - el.clientHeight / 2 });
    });
  };

  return (
    <div className="t-visor">
      <div className={cerca ? "t-visor-marco t-cerca" : "t-visor-marco"} ref={marco}>
        <button type="button" aria-label={cerca ? "Alejar" : "Acercar"}>
          <img src={imagen.src} srcSet={imagen.srcSet} sizes="220vw" alt={`${producto.nombre}, foto ${foto + 1} de ${total}`} onClick={acercar} />
        </button>
      </div>
      {total > 1 && (
        <div className="t-visor-pasos">
          <button type="button" onClick={() => cambiar(-1)} aria-label="Foto anterior">
            <Icono icono={ArrowLeft01Icon} />
          </button>
          <span>
            {foto + 1} / {total}
          </span>
          <button type="button" onClick={() => cambiar(1)} aria-label="Foto siguiente">
            <Icono icono={ArrowRight01Icon} />
          </button>
        </div>
      )}
    </div>
  );
}
