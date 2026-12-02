/**
 * Reúne los restaurantes (una carpeta por cada uno), revisa sus datos y optimiza las fotos.
 * Las carpetas que empiezan por "_" son plantillas y no se publican.
 */
import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import type { Imagen } from "../tiendas/tipos";
import type { Restaurante, RestauranteListo } from "./tipos";

const datos = import.meta.glob<{ default: Restaurante }>(["./*/restaurante.ts", "!./_*/restaurante.ts"], { eager: true });
const fotos = import.meta.glob<{ default: ImageMetadata }>(
  ["./*/fotos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}", "!./_*/fotos/*"],
  { eager: true },
);

const restaurantes = new Map(Object.entries(datos).map(([ruta, modulo]) => [ruta.split("/")[1]!, modulo.default]));

export const slugs = [...restaurantes.keys()];

const LIMITE_PLATOS = { perfil: 150, catalogo: 300, negocio: Infinity };

/** Contraste del color de la marca contra texto blanco (WCAG). */
function contrasteConBlanco(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

function revisar(slug: string, r: Restaurante) {
  const errores: string[] = [];
  const falla = (texto: string) => errores.push(texto);

  if (!/^#[0-9a-f]{6}$/i.test(r.color)) falla(`el color "${r.color}" debe tener la forma #a8330f`);
  else if (contrasteConBlanco(r.color) < 4.5) falla(`el color ${r.color} es muy claro para llevar texto blanco; usa uno más oscuro`);
  if (!r.muestra && !r.whatsapp) falla("falta el número de WhatsApp");
  if (r.whatsapp && !/^\d{11,15}$/.test(r.whatsapp)) falla("el WhatsApp va con indicativo y sin espacios, por ejemplo 573001234567");
  if (!r.muestra) r.enlaces.filter((e) => !e.url).forEach((e) => falla(`el enlace "${e.texto}" no tiene dirección`));
  if (!r.servicios.length) falla("indica al menos un servicio: mesa, domicilio o recoger");
  if (r.servicios.includes("domicilio") && !r.domicilio?.zonas.length) falla("para domicilios agrega al menos una zona con su valor");
  if (r.propina < 0 || r.propina > 10) falla("la propina sugerida no puede pasar del 10 % (Ley 1935 de 2018)");
  if (r.ubicacion && (Math.abs(r.ubicacion.lat) > 90 || Math.abs(r.ubicacion.lng) > 180)) falla("las coordenadas de ubicacion no son válidas");
  for (const f of [...r.horario, ...r.platos.flatMap((p) => p.horario ?? [])]) {
    if (!HORA.test(f.abre) || !HORA.test(f.cierra) || f.abre >= f.cierra) falla(`horario "${f.abre} – ${f.cierra}": usa 24 horas y que cierre después de abrir`);
  }
  if (r.platos.length > LIMITE_PLATOS[r.plan]) falla(`el plan ${r.plan} admite hasta ${LIMITE_PLATOS[r.plan]} platos y hay ${r.platos.length}`);
  if (r.menuDelDia && !r.platos.some((p) => p.id === r.menuDelDia)) falla(`el menú del día "${r.menuDelDia}" no es un plato de la carta`);

  const vistos = new Set<string>();
  for (const p of r.platos) {
    const nombre = `plato "${p.nombre}"`;
    if (!/^[a-z0-9-]+$/.test(p.id)) falla(`${nombre}: el id "${p.id}" solo admite minúsculas, números y guiones`);
    if (vistos.has(p.id)) falla(`${nombre}: el id "${p.id}" está repetido`);
    vistos.add(p.id);
    if (!Number.isInteger(p.precio) || p.precio < 500) falla(`${nombre}: escribe el precio en pesos y sin puntos, por ejemplo 24900`);
    if (!r.secciones.some((s) => s.id === p.seccion)) falla(`${nombre}: la sección "${p.seccion}" no existe`);
    const grupos = new Set<string>();
    for (const g of p.grupos ?? []) {
      if (grupos.has(g.id)) falla(`${nombre}: el grupo "${g.id}" está repetido`);
      grupos.add(g.id);
      if (g.min < 0 || g.max < 1 || g.min > g.max || g.max > g.opciones.length) falla(`${nombre}, "${g.nombre}": revisa min y max (hay ${g.opciones.length} opciones)`);
    }
  }

  for (const archivo of [r.portada, ...r.platos.flatMap((p) => p.fotos)]) {
    if (!fotos[`./${slug}/fotos/${archivo}`]) falla(`no encuentro la foto fotos/${archivo}`);
  }

  if (errores.length) throw new Error(`Revisa el restaurante "${slug}":\n- ${errores.join("\n- ")}`);
}

const original = (slug: string, archivo: string) => fotos[`./${slug}/fotos/${archivo}`]!.default;

async function optimizar(slug: string, archivo: string, anchos: number[]): Promise<Imagen> {
  const foto = original(slug, archivo);
  // No se agranda una foto pequeña.
  const widths = [...new Set(anchos.map((ancho) => Math.min(ancho, foto.width)))];
  const imagen = await getImage({ src: foto, width: widths.at(-1), widths, format: "webp", quality: 76 });
  return { src: imagen.src, srcSet: imagen.srcSet.attribute };
}

export async function prepararRestaurante(slug: string) {
  const r = restaurantes.get(slug);
  if (!r) throw new Error(`No existe el restaurante "${slug}"`);
  revisar(slug, r);

  const [portada, platos, previa] = await Promise.all([
    optimizar(slug, r.portada, [640, 960, 1400, 1600]),
    Promise.all(r.platos.map(async (p) => ({ ...p, imagenes: await Promise.all(p.fotos.map((a) => optimizar(slug, a, [240, 480, 800]))) }))),
    // Imagen que aparece al pegar el enlace en un chat.
    getImage({ src: original(slug, r.portada), width: 1200, height: 630, fit: "cover", format: "jpg", quality: 78 }),
  ]);

  const restaurante: RestauranteListo = { ...r, slug, portada, platos };
  return { restaurante, vistaPrevia: previa.src };
}
