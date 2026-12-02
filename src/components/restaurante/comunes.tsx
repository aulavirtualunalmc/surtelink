import type { Datos } from "../../restaurantes/pedido";
import { pesos } from "../../tiendas/pedido";

/** Un precio que rueda al cambiar, para que se note que se actualizó. */
export function Cifra({ valor }: { valor: number }) {
  return (
    <span className="r-cifra">
      <span key={valor}>{pesos(valor)}</span>
    </span>
  );
}

/** Un toque corto en la mano al agregar. Donde no existe o se pidió menos movimiento, no hace nada. */
export function vibrar() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  navigator.vibrate?.(12);
}

/** Cuánto falta para el pedido mínimo del domicilio. */
export function Minimo({ consumo, minimo }: { consumo: number; minimo: number }) {
  if (!minimo) return null;
  const falta = Math.max(0, minimo - consumo);
  return (
    <div className={falta ? "r-minimo" : "r-minimo r-minimo-listo"}>
      <p role="status">{falta ? <>Te faltan <b>{pesos(falta)}</b> para el domicilio</> : "Ya completaste el pedido mínimo"}</p>
      <span aria-hidden="true">
        <i style={{ scale: `${Math.min(1, consumo / minimo)} 1` }} />
      </span>
    </div>
  );
}

/** La ley pide preguntar por la propina y dejar elegir: nada viene marcado. */
export function Propina({
  porcentaje,
  valor,
  otra,
  onCambiar,
}: {
  porcentaje: number;
  valor: Datos["propina"];
  otra: string;
  onCambiar: (cambio: Partial<Pick<Datos, "propina" | "otraPropina">>) => void;
}) {
  return (
    <>
      <div className="t-opciones">
        {(
          [
            ["si", `Sí, ${porcentaje} %`],
            ["otro", "Otro valor"],
            ["no", "No"],
          ] as const
        ).map(([opcion, nombre]) => (
          <label key={opcion} className="t-chip">
            <input type="radio" name="propina" checked={valor === opcion} onChange={() => onCambiar({ propina: opcion })} />
            <span>{nombre}</span>
          </label>
        ))}
      </div>
      {valor === "otro" && (
        <input
          className="r-otra"
          inputMode="numeric"
          aria-label="Valor de la propina"
          placeholder="Valor de la propina"
          autoFocus
          value={otra}
          onChange={(event) => onCambiar({ otraPropina: event.target.value })}
        />
      )}
    </>
  );
}

/** La marca de verificación que se dibuja sola. */
export function Listo() {
  return (
    <svg className="r-listo" viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">
      <circle cx="28" cy="28" r="26" />
      <path d="M17 29l7.5 7.5L40 21" />
    </svg>
  );
}
