import { Copy01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { comoLlegar, mapaIncrustado, verEnMaps } from "../../tiendas/mapa";
import type { TiendaLista } from "../../tiendas/tipos";
import { Icono } from "./ui";

export default function Mapa({
  tienda,
  estado,
  onCopiar,
}: {
  tienda: Pick<TiendaLista, "nombre" | "direccion" | "ciudad" | "enlaces" | "mapa" | "ubicacion" | "muestra">;
  estado?: { abierto: boolean; texto: string };
  onCopiar: (texto: string) => void;
}) {
  const direccion = `${tienda.direccion}, ${tienda.ciudad}`;
  // Si la tienda puso el enlace de su ficha de Google, ese es el que se abre.
  const ficha = tienda.enlaces.find((e) => e.tipo === "google-maps")?.url || verEnMaps(tienda);

  return (
    <div className="t-mapa">
      <h2>Dónde estamos</h2>
      <p className="t-mapa-direccion">
        <Icono icono={Location01Icon} tam={18} />
        {direccion}
      </p>
      {estado && <p className={estado.abierto ? "t-estado t-estado-abierto" : "t-estado"}>{estado.texto}</p>}

      <div className="t-mapa-marco">
        <span aria-hidden="true">Cargando el mapa…</span>
        <iframe src={mapaIncrustado(tienda)} title={`Mapa de ${tienda.nombre}`} referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>
      {tienda.muestra && !tienda.ubicacion && <p className="t-suave">En esta muestra el mapa señala el barrio. En tu página señala tu local.</p>}

      <a className="t-boton t-boton-marca" href={comoLlegar(tienda)} target="_blank" rel="noopener">
        <img src="/logos/google-maps.svg" alt="" width="20" height="20" />
        Cómo llegar
      </a>
      <button type="button" className="t-boton t-boton-linea" onClick={() => onCopiar(direccion)}>
        <Icono icono={Copy01Icon} tam={18} /> Copiar dirección
      </button>
      <a className="t-texto-boton" href={ficha} target="_blank" rel="noopener">
        Abrir en Google Maps
      </a>
    </div>
  );
}
