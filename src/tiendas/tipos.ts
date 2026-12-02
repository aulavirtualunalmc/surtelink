/** Todo lo que se puede configurar en la página de una tienda. */

/** Igual que en los planes: Perfil muestra productos; Catálogo y Negocio además reciben pedidos. */
export type PlanTienda = "perfil" | "catalogo" | "negocio";

export type Entrega = "envio" | "recoger";

export interface Color {
  nombre: string;
  hex: string;
}

export interface Producto {
  /** Corto, sin espacios y sin repetir. Se usa en el enlace de cada producto. */
  id: string;
  nombre: string;
  /** En pesos, sin puntos: 129900 */
  precio: number;
  /** Precio anterior; si lo pones, el producto aparece en oferta. */
  precioAntes?: number;
  categoria?: string;
  /** Nombres de archivo dentro de la carpeta fotos/. La primera es la principal. */
  fotos: string[];
  /** Qué parte de la foto no recortar, por ejemplo "top". */
  foco?: string;
  descripcion?: string;
  /** Datos que quitan dudas. Si no los sabes, no los pongas. */
  material?: string;
  calce?: string;
  /** Por ejemplo: "La modelo mide 1,65 m y usa talla S". */
  modelo?: string;
  tallas?: string[];
  tallasAgotadas?: string[];
  colores?: Color[];
  nuevo?: boolean;
  agotado?: boolean;
}

export interface Enlace {
  tipo: "instagram" | "tiktok" | "facebook" | "google-maps" | "whatsapp" | "web";
  texto: string;
  /** Vacío en las muestras: el botón explica qué haría. */
  url: string;
}

export interface Franja {
  /** 0 domingo, 1 lunes … 6 sábado. */
  dias: number[];
  /** Formato de 24 horas: "10:00" */
  abre: string;
  cierra: string;
}

export interface Tienda {
  /** true: página de ejemplo (avisa que es una muestra y no aparece en Google). */
  muestra: boolean;
  plan: PlanTienda;
  nombre: string;
  iniciales: string;
  /** Logo redondo o cuadrado (en fotos/). Si lo pones, reemplaza a las iniciales en la portada. */
  logo?: string;
  frase: string;
  ciudad: string;
  direccion: string;
  /** Búsqueda para Google Maps. */
  mapa: string;
  /** Punto exacto del local. En Google Maps: clic derecho sobre el sitio y copiar las coordenadas. */
  ubicacion?: { lat: number; lng: number };
  /** Con indicativo y sin espacios: 573001234567 */
  whatsapp: string;
  /** Color de la marca. En el tema claro debe ser oscuro porque lleva texto blanco encima. */
  color: string;
  /** Aspecto de la página. «oscuro» es para marcas de fondo negro, como letreros dorados. Por defecto, claro. */
  tema?: "claro" | "oscuro";
  /** Solo en tema oscuro: el color claro de botones y detalles, por ejemplo un dorado. */
  acento?: string;
  /** Foto horizontal de arriba. Si no la pones, la portada es de un solo color: el de la marca. */
  portada?: string;
  horario: Franja[];
  enlaces: Enlace[];
  entregas: Entrega[];
  envios: string;
  cambios: string;
  pagos: string[];
  guiaTallas?: { columnas: string[]; filas: string[][] };
  categorias: { id: string; nombre: string }[];
  productos: Producto[];
}

export interface Imagen {
  src: string;
  srcSet: string;
}

export type ProductoListo = Producto & { imagenes: Imagen[] };

/** La tienda con las fotos ya optimizadas, lista para pintar. */
export type TiendaLista = Omit<Tienda, "portada" | "productos" | "logo"> & {
  slug: string;
  portada?: Imagen;
  logo?: Imagen;
  productos: ProductoListo[];
};
