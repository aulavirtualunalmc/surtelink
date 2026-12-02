/** Reglas del pedido y del horario. Sin interfaz, para poder probarlas solas. */
import type { Entrega, Franja, Producto } from "./tipos";

export interface Linea {
  id: string;
  talla?: string;
  color?: string;
  cantidad: number;
}

export interface DatosPedido {
  entrega: Entrega;
  nombre: string;
  direccion: string;
  pago: string;
  nota: string;
}

export const MAXIMO_POR_LINEA = 20;

export const pesos = (valor: number) => `$${valor.toLocaleString("es-CO")}`;

export const descuento = (p: Producto) =>
  p.precioAntes && p.precioAntes > p.precio ? Math.round((1 - p.precio / p.precioAntes) * 100) : 0;

export const tallaDisponible = (p: Producto, talla: string) => !p.agotado && !p.tallasAgotadas?.includes(talla);

export const disponible = (p: Producto) => !p.agotado && (!p.tallas?.length || p.tallas.some((t) => tallaDisponible(p, t)));

export const claveDe = (l: Omit<Linea, "cantidad">) => [l.id, l.talla ?? "", l.color ?? ""].join("|");

const limitar = (cantidad: number) => Math.min(MAXIMO_POR_LINEA, Math.max(1, Math.floor(cantidad)));

export function agregar(bolsa: Linea[], linea: Linea): Linea[] {
  const clave = claveDe(linea);
  if (!bolsa.some((l) => claveDe(l) === clave)) return [...bolsa, { ...linea, cantidad: limitar(linea.cantidad) }];
  return bolsa.map((l) => (claveDe(l) === clave ? { ...l, cantidad: limitar(l.cantidad + linea.cantidad) } : l));
}

export function cambiarCantidad(bolsa: Linea[], clave: string, cantidad: number): Linea[] {
  if (cantidad < 1) return bolsa.filter((l) => claveDe(l) !== clave);
  return bolsa.map((l) => (claveDe(l) === clave ? { ...l, cantidad: limitar(cantidad) } : l));
}

/** Quita de una bolsa guardada lo que ya no existe o se agotó. */
export function limpiar(guardada: unknown, productos: Producto[]): Linea[] {
  if (!Array.isArray(guardada)) return [];
  return guardada.reduce<Linea[]>((bolsa, l: Partial<Linea> | null) => {
    const p = productos.find((item) => item.id === l?.id);
    if (!l || !p || !disponible(p) || typeof l.cantidad !== "number" || !Number.isFinite(l.cantidad)) return bolsa;
    if (p.tallas?.length && (!l.talla || !p.tallas.includes(l.talla) || !tallaDisponible(p, l.talla))) return bolsa;
    if (p.colores?.length && !p.colores.some((c) => c.nombre === l.color)) return bolsa;
    return agregar(bolsa, { id: p.id, talla: l.talla, color: l.color, cantidad: l.cantidad });
  }, []);
}

export const total = (bolsa: Linea[], productos: Producto[]) =>
  bolsa.reduce((suma, l) => suma + (productos.find((p) => p.id === l.id)?.precio ?? 0) * l.cantidad, 0);

export const detalleDe = (l: Linea) => [l.talla && `Talla ${l.talla}`, l.color].filter(Boolean).join(" · ");

export function mensajePedido(tienda: string, bolsa: Linea[], productos: Producto[], datos: DatosPedido): string {
  const articulos = bolsa.flatMap((l) => {
    const p = productos.find((item) => item.id === l.id);
    if (!p) return [];
    return [[`${l.cantidad} × ${p.nombre}`, detalleDe(l), pesos(p.precio * l.cantidad)].filter(Boolean).join("\n")];
  });
  const envio = datos.entrega === "envio";
  const cierre = [
    `Total: ${pesos(total(bolsa, productos))}${envio ? " (sin envío)" : ""}`,
    `Entrega: ${envio ? "envío a domicilio" : "recojo en la tienda"}`,
    envio && datos.direccion.trim() && `Dirección: ${datos.direccion.trim()}`,
    datos.pago && `Pago: ${datos.pago}`,
    datos.nombre.trim() && `Nombre: ${datos.nombre.trim()}`,
    datos.nota.trim() && `Nota: ${datos.nota.trim()}`,
  ].filter(Boolean);
  return [`Hola, ${tienda}. Quiero hacer este pedido:`, ...articulos, cierre.join("\n")].join("\n\n");
}

export const mensajeConsulta = (tienda: string, p: Producto, enlace: string) =>
  `Hola, ${tienda}. Quiero preguntar por: ${p.nombre} (${pesos(p.precio)}).\n${enlace}`;

/** Sin número (en las muestras), WhatsApp deja elegir a quién enviarlo. */
export const enlaceWhatsApp = (numero: string, texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

/* ---------- Horario ---------- */

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
/** La semana se muestra empezando en lunes. */
const SEMANA = [1, 2, 3, 4, 5, 6, 0];

const minutos = (hora: string) => {
  const [h = 0, m = 0] = hora.split(":").map(Number);
  return h * 60 + m;
};

export const horaCorta = (hora: string) => {
  const [h = 0, m = 0] = hora.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h % 24 < 12 ? "a. m." : "p. m."}`;
};

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

const nombrarDias = (dias: number[]) => {
  const orden = SEMANA.filter((d) => dias.includes(d));
  const seguidos = orden.every((d, i) => i === 0 || SEMANA.indexOf(d) === SEMANA.indexOf(orden[i - 1]!) + 1);
  const nombres = orden.map((d) => DIAS[d]!);
  if (nombres.length > 2 && seguidos) return mayuscula(`${nombres[0]} a ${nombres.at(-1)}`);
  return mayuscula(nombres.length > 1 ? `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}` : (nombres[0] ?? ""));
};

export function tablaHorario(horario: Franja[]): { dias: string; horas: string }[] {
  const filas = horario.map((f) => ({ dias: nombrarDias(f.dias), horas: `${horaCorta(f.abre)} – ${horaCorta(f.cierra)}` }));
  const cerrados = SEMANA.filter((d) => !horario.some((f) => f.dias.includes(d)));
  return cerrados.length ? [...filas, { dias: nombrarDias(cerrados), horas: "Cerrado" }] : filas;
}

export function estadoHorario(horario: Franja[], dia: number, ahora: number): { abierto: boolean; texto: string } {
  const hoy = horario.filter((f) => f.dias.includes(dia)).sort((a, b) => minutos(a.abre) - minutos(b.abre));
  const actual = hoy.find((f) => ahora >= minutos(f.abre) && ahora < minutos(f.cierra));
  if (actual) return { abierto: true, texto: `Abierto · cierra ${horaCorta(actual.cierra)}` };
  for (let salto = 0; salto <= 7; salto++) {
    const d = (dia + salto) % 7;
    const proxima = horario
      .filter((f) => f.dias.includes(d) && (salto > 0 || minutos(f.abre) > ahora))
      .sort((a, b) => minutos(a.abre) - minutos(b.abre))[0];
    if (proxima) {
      const cuando = salto === 0 ? "a las" : salto === 1 ? "mañana a las" : `el ${DIAS[d]} a las`;
      return { abierto: false, texto: `Cerrado · abre ${cuando} ${horaCorta(proxima.abre)}` };
    }
  }
  return { abierto: false, texto: "Cerrado" };
}

/** Día y minutos actuales en Colombia, sin depender del reloj de quien visita. */
export function ahoraEnColombia(fecha = new Date()): { dia: number; minutos: number } {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Bogota", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(fecha)
      .map((p) => [p.type, p.value]),
  );
  return {
    dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(partes.weekday!),
    minutos: Number(partes.hour) * 60 + Number(partes.minute),
  };
}
