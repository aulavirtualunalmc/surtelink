/** Direcciones de Google Maps de una tienda. No necesitan clave. */
import type { Tienda } from "./tipos";

type Lugar = Pick<Tienda, "mapa" | "ubicacion">;

/** El punto exacto si se conoce; si no, la búsqueda escrita en `mapa`. */
const destino = ({ mapa, ubicacion }: Lugar) => encodeURIComponent(ubicacion ? `${ubicacion.lat},${ubicacion.lng}` : mapa);

/** Mapa para incrustar en la página: con punto exacto se acerca más. */
export const mapaIncrustado = (t: Lugar) => `https://www.google.com/maps?q=${destino(t)}&z=${t.ubicacion ? 17 : 15}&hl=es&output=embed`;

/** Abre la ruta desde donde esté quien visita. */
export const comoLlegar = (t: Lugar) => `https://www.google.com/maps/dir/?api=1&destination=${destino(t)}`;

/** Abre el lugar en Google Maps. */
export const verEnMaps = (t: Lugar) => `https://www.google.com/maps/search/?api=1&query=${destino(t)}`;
