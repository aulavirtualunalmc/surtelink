/**
 * Reúne las tiendas (una carpeta por cada una), revisa sus datos y optimiza las fotos.
 * Las carpetas que empiezan por "_" son plantillas y no se publican.
 */
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import type { Imagen, Tienda, TiendaLista } from "./tipos";

const datos = import.meta.glob<{ default: Tienda }>(["./*/tienda.ts", "!./_*/tienda.ts"], { eager: true });
const fotos = import.meta.glob<{ default: ImageMetadata }>(
  ["./*/fotos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}", "!./_*/fotos/*"],
  { eager: true },
);

const tiendas = new Map(Object.entries(datos).map(([ruta, modulo]) => [ruta.split("/")[1]!, modulo.default]));

export const slugs = [...tiendas.keys()];

/** Cada prenda tiene su propia dirección, con su propia vista previa al compartirla. */
export const rutasDeProductos = () =>
  [...tiendas].flatMap(([slug, t]) => t.productos.map((p) => ({ params: { slug, producto: p.id } })));

const LIMITE_PRODUCTOS = { perfil: 150, catalogo: 300, negocio: Infinity };

/** Contraste del color de la marca contra texto blanco (WCAG). */
function contrasteConBlanco(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

function revisar(slug: string, t: Tienda) {
  const errores: string[] = [];
  const falla = (texto: string) => errores.push(texto);

  if (!/^#[0-9a-f]{6}$/i.test(t.color)) falla(`el color "${t.color}" debe tener la forma #8a2d3b`);
  else if (t.tema !== "oscuro" && contrasteConBlanco(t.color) < 4.5) falla(`el color ${t.color} es muy claro para llevar texto blanco; usa uno más oscuro`);
  if (t.tema === "oscuro") {
    if (!t.acento || !/^#[0-9a-f]{6}$/i.test(t.acento)) falla("el tema oscuro necesita un acento con la forma #d4a574");
    // Sobre el acento va texto oscuro: tiene que ser un color claro.
    else if (contrasteConBlanco(t.acento) > 3) falla(`el acento ${t.acento} es muy oscuro para un tema oscuro; usa uno más claro`);
  }
  if (!t.muestra && !t.whatsapp) falla("falta el número de WhatsApp");
  if (t.whatsapp && !/^\d{11,15}$/.test(t.whatsapp)) falla("el WhatsApp va con indicativo y sin espacios, por ejemplo 573001234567");
  if (!t.muestra) t.enlaces.filter((e) => !e.url).forEach((e) => falla(`el enlace "${e.texto}" no tiene dirección`));
  if (t.plan === "perfil" && t.enlaces.length > 8) falla("el plan Perfil admite hasta 8 enlaces");
  if (!t.entregas.length) falla("indica al menos una forma de entrega");
  if (t.ubicacion && (Math.abs(t.ubicacion.lat) > 90 || Math.abs(t.ubicacion.lng) > 180)) {
    falla("las coordenadas de ubicacion no son válidas: van como { lat: 6.2442, lng: -75.5915 }");
  }
  if (t.productos.length > LIMITE_PRODUCTOS[t.plan]) {
    falla(`el plan ${t.plan} admite hasta ${LIMITE_PRODUCTOS[t.plan]} productos y hay ${t.productos.length}`);
  }

  const vistos = new Set<string>();
  for (const p of t.productos) {
    const nombre = `producto "${p.nombre}"`;
    if (!/^[a-z0-9-]+$/.test(p.id)) falla(`${nombre}: el id "${p.id}" solo admite minúsculas, números y guiones`);
    if (vistos.has(p.id)) falla(`${nombre}: el id "${p.id}" está repetido`);
    vistos.add(p.id);
    if (!Number.isInteger(p.precio) || p.precio < 1000) falla(`${nombre}: escribe el precio en pesos y sin puntos, por ejemplo 89900`);
    if (!p.fotos.length) falla(`${nombre}: necesita al menos una foto`);
    if (p.categoria && !t.categorias.some((c) => c.id === p.categoria)) falla(`${nombre}: la categoría "${p.categoria}" no existe`);
    p.tallasAgotadas?.filter((talla) => !p.tallas?.includes(talla)).forEach((talla) => falla(`${nombre}: la talla agotada "${talla}" no está en sus tallas`));
  }

  for (const archivo of [...(t.portada ? [t.portada] : []), ...(t.logo ? [t.logo] : []), ...t.productos.flatMap((p) => p.fotos)]) {
    if (!fotos[`./${slug}/fotos/${archivo}`]) falla(`no encuentro la foto fotos/${archivo}`);
  }

  if (errores.length) throw new Error(`Revisa la tienda "${slug}":\n- ${errores.join("\n- ")}`);
}

const original = (slug: string, archivo: string) => fotos[`./${slug}/fotos/${archivo}`]!.default;

async function optimizar(slug: string, archivo: string, anchos: number[]): Promise<Imagen> {
  const foto = original(slug, archivo);
  // No se agranda una foto pequeña.
  const widths = [...new Set(anchos.map((ancho) => Math.min(ancho, foto.width)))];
  const imagen = await getImage({ src: foto, width: widths.at(-1), widths, format: "webp", quality: 78 });
  return { src: imagen.src, srcSet: imagen.srcSet.attribute };
}

export async function prepararTienda(slug: string, productoId?: string) {
  const t = tiendas.get(slug);
  if (!t) throw new Error(`No existe la tienda "${slug}"`);
  revisar(slug, t);

  const producto = t.productos.find((p) => p.id === productoId);
  // La prenda se ve vertical al compartirla; la tienda, horizontal.
  const [ancho, alto] = producto ? [900, 1200] : [1200, 630];

  const [portada, logo, productos, previa] = await Promise.all([
    t.portada ? optimizar(slug, t.portada, [640, 960, 1400, 1600]) : undefined,
    t.logo ? optimizar(slug, t.logo, [152, 228]) : undefined,
    Promise.all(
      t.productos.map(async (p) => ({
        ...p,
        imagenes: await Promise.all(p.fotos.map((archivo) => optimizar(slug, archivo, [360, 600, 960]))),
      })),
    ),
    // Imagen que aparece al pegar el enlace en un chat.
    getImage({ src: original(slug, producto?.fotos[0] ?? t.portada ?? t.productos[0]!.fotos[0]!), width: ancho, height: alto, fit: "cover", format: "jpg", quality: 78 }),
  ]);

  const lista: TiendaLista = { ...t, slug, portada, logo, productos };
  return { tienda: lista, producto, vistaPrevia: { src: previa.src, ancho: ancho!, alto: alto! } };
}
