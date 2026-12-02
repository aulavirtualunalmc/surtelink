/** Todo lo que se puede configurar en la carta de un restaurante. */
import type { Enlace, Franja, Imagen, PlanTienda } from "../tiendas/tipos";

export type Servicio = "mesa" | "domicilio" | "recoger";

export type Etiqueta = "recomendado" | "nuevo" | "vegetariano" | "picante";

export interface Opcion {
  nombre: string;
  /** Lo que suma al precio. Sin precio, no cambia el valor. */
  precio?: number;
  agotada?: boolean;
}

/** Una pregunta sobre el plato: término, adiciones, qué quitar… */
export interface Grupo {
  id: string;
  nombre: string;
  /** 0 = opcional. 1 o más = hay que elegir. */
  min: number;
  /** Cuántas se pueden marcar. */
  max: number;
  opciones: Opcion[];
}

export interface Plato {
  id: string;
  nombre: string;
  /** En pesos, con impuestos incluidos y sin puntos: 24900 */
  precio: number;
  seccion: string;
  descripcion?: string;
  /** Archivos dentro de fotos/. Puede no tener foto. */
  fotos: string[];
  foco?: string;
  etiquetas?: Etiqueta[];
  /** Escribe solo lo que el restaurante pueda asegurar. */
  alergenos?: string[];
  grupos?: Grupo[];
  /** Solo se pide en estos días y horas. */
  horario?: Franja;
  /** "Se acabó hoy". */
  agotado?: boolean;
  /** Bebidas con alcohol: nunca se sugieren. */
  alcohol?: boolean;
}

export interface Restaurante {
  muestra: boolean;
  plan: PlanTienda;
  nombre: string;
  iniciales: string;
  frase: string;
  ciudad: string;
  direccion: string;
  mapa: string;
  ubicacion?: { lat: number; lng: number };
  /** Con indicativo y sin espacios: 573001234567 */
  whatsapp: string;
  /** Color de la marca. Debe ser oscuro porque lleva texto blanco encima. */
  color: string;
  portada: string;
  horario: Franja[];
  enlaces: Enlace[];
  servicios: Servicio[];
  /** Cuántas mesas hay; sirve para los códigos QR de cada una. */
  mesas?: number;
  domicilio?: { zonas: { nombre: string; valor: number }[]; minimo: number; tiempo: string };
  recoger?: { tiempo: string };
  reservas?: { maximo: number };
  /** Propina voluntaria sugerida en la mesa, en porcentaje. La ley permite máximo 10. 0 = no se sugiere. */
  propina: number;
  /** Por ejemplo: "Los precios incluyen impoconsumo." */
  impuestos: string;
  pagos: string[];
  /** Plato que se destaca arriba como menú del día. */
  menuDelDia?: string;
  /** `sugerir`: sus platos sencillos se ofrecen antes de enviar el pedido. */
  secciones: { id: string; nombre: string; nota?: string; sugerir?: boolean }[];
  platos: Plato[];
}

export type PlatoListo = Plato & { imagenes: Imagen[] };

export type RestauranteListo = Omit<Restaurante, "portada" | "platos"> & {
  slug: string;
  portada: Imagen;
  platos: PlatoListo[];
};
