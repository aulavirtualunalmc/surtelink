/** Buscar, filtrar, ordenar y recomendar productos. Sin interfaz, para poder probarlo solo. */
import { descuento, disponible, tallaDisponible } from "./pedido";
import type { Producto } from "./tipos";

export type Orden = "destacados" | "menor" | "mayor";

export interface Filtro {
  /** "todo", "ofertas", "guardados" o el id de una categoría. */
  categoria: string;
  texto: string;
  tallas: string[];
  orden: Orden;
  soloDisponibles: boolean;
}

export const SIN_FILTRO: Filtro = { categoria: "todo", texto: "", tallas: [], orden: "destacados", soloDisponibles: false };

const LETRAS = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];

/** Todas las tallas de la tienda: primero las de letra y después las numéricas. */
export function tallasDe(productos: Producto[]): string[] {
  const peso = (talla: string) => {
    const letra = LETRAS.indexOf(talla.toUpperCase());
    if (letra >= 0) return letra;
    const numero = Number(talla);
    return Number.isFinite(numero) ? 100 + numero : 10_000;
  };
  return [...new Set(productos.flatMap((p) => p.tallas ?? []))].sort((a, b) => peso(a) - peso(b) || a.localeCompare(b, "es"));
}

export function gruposDeTallas(tallas: string[]) {
  const numericas = tallas.filter((t) => Number.isFinite(Number(t)));
  const otras = tallas.filter((t) => !numericas.includes(t));
  return [
    { nombre: "Tu talla", tallas: otras },
    { nombre: otras.length ? "Tallas numéricas" : "Tu talla", tallas: numericas },
  ].filter((grupo) => grupo.tallas.length);
}

/** Sin tildes ni mayúsculas, para que "chaqueta" encuentre "Chaqueta". */
const llano = (texto: string) => texto.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

function coincide(p: Producto, categorias: { id: string; nombre: string }[], texto: string) {
  const categoria = categorias.find((c) => c.id === p.categoria)?.nombre ?? "";
  const pajar = llano([p.nombre, categoria, p.descripcion ?? "", ...(p.colores?.map((c) => c.nombre) ?? [])].join(" "));
  // El plural no debe esconder resultados: "vestidos" también encuentra "vestido".
  return llano(texto)
    .split(/\s+/)
    .filter(Boolean)
    .every((palabra) => pajar.includes(palabra.length > 3 ? palabra.replace(/e?s$/, "") : palabra));
}

/** Lo agotado siempre queda al final. */
const primeroDisponibles = (a: Producto, b: Producto) => Number(disponible(b)) - Number(disponible(a));

export function filtrar<P extends Producto>(
  productos: P[],
  categorias: { id: string; nombre: string }[],
  filtro: Filtro,
  guardados: string[] = [],
): P[] {
  const { categoria, texto, tallas, orden, soloDisponibles } = filtro;
  return productos
    .filter(
      (p) =>
        (categoria === "todo" ||
          (categoria === "ofertas" ? descuento(p) > 0 : categoria === "guardados" ? guardados.includes(p.id) : p.categoria === categoria)) &&
        coincide(p, categorias, texto) &&
        // La talla única le sirve a cualquiera.
        (!tallas.length || (p.tallas?.length ? tallas.some((t) => p.tallas!.includes(t) && tallaDisponible(p, t)) : disponible(p))) &&
        (!soloDisponibles || disponible(p)),
    )
    .sort((a, b) => primeroDisponibles(a, b) || (orden === "destacados" ? 0 : orden === "menor" ? a.precio - b.precio : b.precio - a.precio));
}

/** Cuántos ajustes hay puestos en la ventana de filtros. */
export const ajustes = (f: Filtro) => f.tallas.length + Number(f.orden !== "destacados") + Number(f.soloDisponibles);

/** Otras prendas disponibles, empezando por las de la misma categoría. */
export function similares<P extends Producto>(producto: P, productos: P[], cuantos = 6): P[] {
  const misma = (p: Producto) => Number(p.categoria === producto.categoria);
  return productos
    .filter((p) => p.id !== producto.id && disponible(p))
    .sort((a, b) => misma(b) - misma(a))
    .slice(0, cuantos);
}
