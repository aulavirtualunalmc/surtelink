import { Add01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { descuento, disponible, pesos, tallaDisponible } from "../../tiendas/pedido";
import type { ProductoListo } from "../../tiendas/tipos";
import { Corazon, Foto, Icono } from "./ui";

export default function Tarjeta({
  producto,
  enlace,
  guardado,
  prisa,
  nombreFoto,
  eligiendo,
  onAbrir,
  onGuardar,
  onElegir,
  onRapido,
}: {
  producto: ProductoListo;
  enlace: string;
  guardado: boolean;
  prisa: boolean;
  nombreFoto?: string;
  /** true mientras se escoge la talla encima de la foto. */
  eligiendo: boolean;
  onAbrir: (id: string) => void;
  onGuardar: (id: string) => void;
  onElegir: (id: string | null) => void;
  /** Sin esta función (plan Perfil) no hay botón de agregar. */
  onRapido?: (producto: ProductoListo, talla: string | undefined, foto: HTMLImageElement | null) => void;
}) {
  const hay = disponible(producto);
  const rebaja = descuento(producto);
  const [listo, setListo] = useState(false);
  const fila = useRef<HTMLLIElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const tallas = producto.tallas ?? [];

  useEffect(() => {
    if (!listo) return;
    const fin = window.setTimeout(() => setListo(false), 1500);
    return () => window.clearTimeout(fin);
  }, [listo]);

  // Al abrir las tallas, el teclado empieza en la primera disponible.
  useEffect(() => {
    if (eligiendo) fila.current?.querySelector<HTMLButtonElement>(".t-rapida-tallas button:not(:disabled)")?.focus({ preventScroll: true });
  }, [eligiendo]);

  const agregar = (talla?: string) => {
    onRapido!(producto, talla, fila.current?.querySelector("img") ?? null);
    onElegir(null);
    setListo(true);
    boton.current?.focus({ preventScroll: true });
  };

  return (
    <li
      ref={fila}
      className={hay ? "t-tarjeta" : "t-tarjeta t-agotada"}
      data-producto={producto.id}
      style={{ "--nombre": `p-${producto.id}` } as CSSProperties}
    >
      <a
        href={enlace}
        onClick={(event) => {
          // Con Ctrl o clic central se abre en otra pestaña, como cualquier enlace.
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          onAbrir(producto.id);
        }}
      >
        <span className="t-tarjeta-foto">
          <Foto producto={producto} tamanos="(min-width: 1040px) 280px, (min-width: 700px) 33vw, 50vw" prisa={prisa} nombre={nombreFoto} />
          {/* En computador, al pasar el cursor se ve la segunda foto. */}
          {producto.imagenes.length > 1 && <Foto producto={producto} indice={1} tamanos="(min-width: 1040px) 280px, 33vw" />}
          {!hay ? (
            <span className="t-sello">Agotado</span>
          ) : rebaja ? (
            <span className="t-sello t-sello-marca">−{rebaja} %</span>
          ) : producto.nuevo ? (
            <span className="t-sello">Nuevo</span>
          ) : null}
        </span>
        <span className="t-tarjeta-nombre">{producto.nombre}</span>
        <span className="t-precio">
          {pesos(producto.precio)}
          {rebaja > 0 && <s>{pesos(producto.precioAntes!)}</s>}
        </span>
        <span className="t-tarjeta-detalle">
          {producto.colores?.map((c) => <i key={c.nombre} style={{ background: c.hex }} title={c.nombre} />)}
          {tallas.length ? (
            tallas.map((talla) =>
              tallaDisponible(producto, talla) ? (
                <span key={talla}>{talla}</span>
              ) : (
                <s key={talla}>
                  <span className="sr-only">agotada: </span>
                  {talla}
                </s>
              ),
            )
          ) : (
            <span>Talla única</span>
          )}
        </span>
      </a>
      <Corazon producto={producto} guardado={guardado} onCambiar={() => onGuardar(producto.id)} />

      {onRapido && hay && (
        // Ocupa exactamente el área de la foto.
        <div
          className="t-rapida"
          onBlur={(event) => eligiendo && !event.currentTarget.contains(event.relatedTarget) && onElegir(null)}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !eligiendo) return;
            onElegir(null);
            boton.current?.focus();
          }}
        >
          {eligiendo && (
            <div className="t-rapida-tallas" role="group" aria-label={`Talla de ${producto.nombre}`}>
              <p>¿Tu talla?</p>
              <div>
                {tallas.map((talla) => (
                  <button type="button" key={talla} disabled={!tallaDisponible(producto, talla)} onClick={() => agregar(talla)}>
                    {talla}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            ref={boton}
            className={listo ? "t-mas t-mas-listo" : "t-mas"}
            aria-label={eligiendo ? "Cerrar tallas" : `Agregar ${producto.nombre} al pedido`}
            aria-expanded={tallas.length > 1 ? eligiendo : undefined}
            onClick={() => {
              if (eligiendo) onElegir(null);
              else if (tallas.length > 1) onElegir(producto.id);
              else agregar(tallas[0]);
            }}
          >
            <Icono key={`${listo}-${eligiendo}`} icono={listo ? Tick02Icon : eligiendo ? Cancel01Icon : Add01Icon} tam={19} />
          </button>
        </div>
      )}
    </li>
  );
}
