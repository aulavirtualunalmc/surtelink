/** Reglas de la carta, el pedido y las reservas. Sin interfaz, para poder probarlas solas. */
import { horaCorta, pesos } from "../tiendas/pedido";
import type { Franja } from "../tiendas/tipos";
import type { Plato, Restaurante, Servicio } from "./tipos";

/** Opciones elegidas: id del grupo → nombres. */
export type Elegidas = Record<string, string[]>;

export interface Linea {
  id: string;
  elegidas: Elegidas;
  nota: string;
  cantidad: number;
}

export interface Datos {
  servicio: Servicio;
  mesa: string;
  nombre: string;
  zona: string;
  direccion: string;
  pago: string;
  /** Con cuánto paga en efectivo, para llevar el cambio. */
  paga: string;
  /** En la mesa hay que preguntar: "" es que aún no respondió. */
  propina: "" | "si" | "no" | "otro";
  otraPropina: string;
  nota: string;
}

export const MAXIMO_POR_LINEA = 30;

const minutos = (hora: string) => {
  const [h = 0, m = 0] = hora.split(":").map(Number);
  return h * 60 + m;
};

const enFranja = (f: Franja, dia: number, ahora: number) => f.dias.includes(dia) && ahora >= minutos(f.abre) && ahora < minutos(f.cierra);

/** Sin horario propio, un plato se pide siempre que no esté agotado. */
export const enSuHorario = (p: Plato, dia: number, ahora: number) => !p.horario || enFranja(p.horario, dia, ahora);

export const estaAbierto = (horario: Franja[], dia: number, ahora: number) => horario.some((f) => enFranja(f, dia, ahora));

/** Un plato obligatorio con todas sus opciones agotadas no se puede pedir. */
export const hayPlato = (p: Plato) => !p.agotado && !p.grupos?.some((g) => g.opciones.filter((o) => !o.agotada).length < g.min);

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

export function textoHorario(f: Franja) {
  const semana = [1, 2, 3, 4, 5, 6, 0].filter((d) => f.dias.includes(d));
  const seguidos = semana.every((d, i) => i === 0 || d === (semana[i - 1]! + 1) % 7);
  const dias =
    semana.length === 7
      ? "todos los días"
      : semana.length > 2 && seguidos
        ? `de ${DIAS[semana[0]!]} a ${DIAS[semana.at(-1)!]}`
        : semana.map((d) => DIAS[d]).join(", ");
  return `${dias}, de ${horaCorta(f.abre)} a ${horaCorta(f.cierra)}`;
}

/* ---------- Opciones y precios ---------- */

/** Nombres de los grupos obligatorios a los que les falta elegir. */
export const faltanPorElegir = (p: Plato, elegidas: Elegidas) =>
  (p.grupos ?? []).filter((g) => (elegidas[g.id]?.length ?? 0) < g.min).map((g) => g.nombre);

/** Marca o desmarca una opción respetando el máximo del grupo. */
export function alternar(p: Plato, elegidas: Elegidas, grupoId: string, opcion: string): Elegidas {
  const grupo = p.grupos?.find((g) => g.id === grupoId);
  if (!grupo?.opciones.some((o) => o.nombre === opcion && !o.agotada)) return elegidas;
  const actuales = elegidas[grupoId] ?? [];
  let nuevas: string[];
  if (grupo.max === 1) nuevas = actuales[0] === opcion && grupo.min === 0 ? [] : [opcion];
  else if (actuales.includes(opcion)) nuevas = actuales.filter((o) => o !== opcion);
  else if (actuales.length >= grupo.max) return elegidas;
  else nuevas = [...actuales, opcion];
  return { ...elegidas, [grupoId]: nuevas };
}

export function precioUnitario(p: Plato, elegidas: Elegidas) {
  return (p.grupos ?? []).reduce(
    (total, g) => total + g.opciones.filter((o) => elegidas[g.id]?.includes(o.nombre)).reduce((suma, o) => suma + (o.precio ?? 0), 0),
    p.precio,
  );
}

/** Texto de lo elegido, en el orden de la carta. */
export function detalle(p: Plato, elegidas: Elegidas): string[] {
  return (p.grupos ?? []).flatMap((g) => {
    const marcadas = g.opciones.filter((o) => elegidas[g.id]?.includes(o.nombre));
    if (!marcadas.length) return [];
    return [`${g.nombre}: ${marcadas.map((o) => (o.precio ? `${o.nombre} (+${pesos(o.precio)})` : o.nombre)).join(", ")}`];
  });
}

/* ---------- Pedido ---------- */

/** Dos líneas son la misma si el plato, las opciones y la nota coinciden. */
export const claveDe = (l: Omit<Linea, "cantidad">) =>
  JSON.stringify([
    l.id,
    Object.keys(l.elegidas)
      .sort()
      .filter((g) => l.elegidas[g]!.length)
      .map((g) => [g, [...l.elegidas[g]!].sort()]),
    l.nota.trim(),
  ]);

const limitar = (n: number) => Math.min(MAXIMO_POR_LINEA, Math.max(1, Math.floor(n)));

export function agregar(pedido: Linea[], linea: Linea): Linea[] {
  const clave = claveDe(linea);
  if (!pedido.some((l) => claveDe(l) === clave)) return [...pedido, { ...linea, cantidad: limitar(linea.cantidad) }];
  return pedido.map((l) => (claveDe(l) === clave ? { ...l, cantidad: limitar(l.cantidad + linea.cantidad) } : l));
}

export function cambiarCantidad(pedido: Linea[], clave: string, cantidad: number): Linea[] {
  if (cantidad < 1) return pedido.filter((l) => claveDe(l) !== clave);
  return pedido.map((l) => (claveDe(l) === clave ? { ...l, cantidad: limitar(cantidad) } : l));
}

/** Quita de un pedido guardado lo que ya no existe, se agotó o cambió de opciones. */
export function limpiar(guardado: unknown, platos: Plato[]): Linea[] {
  if (!Array.isArray(guardado)) return [];
  return guardado.reduce<Linea[]>((pedido, l: Partial<Linea> | null) => {
    const p = platos.find((item) => item.id === l?.id);
    if (!l || !p || !hayPlato(p) || typeof l.cantidad !== "number" || !Number.isFinite(l.cantidad)) return pedido;
    const elegidas: Elegidas = {};
    for (const g of p.grupos ?? []) {
      const marcadas = l.elegidas?.[g.id];
      if (!Array.isArray(marcadas)) continue;
      elegidas[g.id] = marcadas.filter((nombre) => g.opciones.some((o) => o.nombre === nombre && !o.agotada)).slice(0, g.max);
    }
    if (faltanPorElegir(p, elegidas).length) return pedido;
    return agregar(pedido, { id: p.id, elegidas, nota: typeof l.nota === "string" ? l.nota : "", cantidad: l.cantidad });
  }, []);
}

export const subtotal = (pedido: Linea[], platos: Plato[]) =>
  pedido.reduce((suma, l) => {
    const p = platos.find((item) => item.id === l.id);
    return suma + (p ? precioUnitario(p, l.elegidas) * l.cantidad : 0);
  }, 0);

/** "20.000", "$20000" → 20000. */
export const soloNumero = (texto: string) => Number(texto.replace(/\D/g, "")) || 0;

type ReglasDeCobro = Pick<Restaurante, "propina" | "domicilio">;

export function cuentas(r: ReglasDeCobro, platos: Plato[], pedido: Linea[], datos: Datos) {
  const consumo = subtotal(pedido, platos);
  const zona = datos.servicio === "domicilio" ? r.domicilio?.zonas.find((z) => z.nombre === datos.zona) : undefined;
  // La propina solo se pregunta en la mesa y siempre es voluntaria.
  const conPropina = datos.servicio === "mesa" && r.propina > 0;
  const propina = !conPropina
    ? 0
    : datos.propina === "si"
      ? Math.round((consumo * r.propina) / 100 / 100) * 100
      : datos.propina === "otro"
        ? soloNumero(datos.otraPropina)
        : 0;
  const envio = zona?.valor ?? 0;
  const total = consumo + envio + propina;
  const faltaParaMinimo = datos.servicio === "domicilio" ? Math.max(0, (r.domicilio?.minimo ?? 0) - consumo) : 0;
  return { consumo, zona, envio, propina, total, faltaParaMinimo };
}

export type Errores = Partial<Record<"mesa" | "nombre" | "zona" | "direccion" | "paga" | "propina" | "minimo", string>>;

export function revisarPedido(r: ReglasDeCobro & Pick<Restaurante, "mesas">, platos: Plato[], pedido: Linea[], datos: Datos): Errores {
  const { total, faltaParaMinimo } = cuentas(r, platos, pedido, datos);
  const errores: Errores = {};
  if (datos.servicio === "mesa") {
    const mesa = Number(datos.mesa);
    if (!Number.isInteger(mesa) || mesa < 1 || mesa > (r.mesas ?? 999)) errores.mesa = r.mesas ? `Escribe un número de mesa entre 1 y ${r.mesas}.` : "Escribe el número de tu mesa.";
    if (r.propina > 0 && !datos.propina) errores.propina = "Dinos si quieres incluir la propina.";
    if (datos.propina === "otro" && !soloNumero(datos.otraPropina)) errores.propina = "Escribe el valor de la propina.";
  } else if (!datos.nombre.trim()) errores.nombre = "Escribe tu nombre.";
  if (datos.servicio === "domicilio") {
    if (!datos.zona) errores.zona = "Elige tu barrio.";
    if (!datos.direccion.trim()) errores.direccion = "Escribe a dónde te lo llevamos.";
    if (faltaParaMinimo) errores.minimo = `Agrega ${pesos(faltaParaMinimo)} para completar el pedido mínimo.`;
  }
  if (datos.pago.startsWith("Efectivo") && datos.paga.trim() && soloNumero(datos.paga) < total) errores.paga = `Debe ser al menos ${pesos(total)}.`;
  return errores;
}

export function mensajePedido(
  r: ReglasDeCobro & Pick<Restaurante, "nombre">,
  platos: Plato[],
  pedido: Linea[],
  datos: Datos,
  fueraDeHorario = false,
): string {
  const titulo =
    datos.servicio === "mesa" ? `Pedido para la mesa ${datos.mesa.trim()}` : datos.servicio === "domicilio" ? "Pedido a domicilio" : "Pedido para recoger";
  const articulos = pedido.flatMap((l) => {
    const p = platos.find((item) => item.id === l.id);
    if (!p) return [];
    return [
      [`${l.cantidad} × ${p.nombre} — ${pesos(precioUnitario(p, l.elegidas) * l.cantidad)}`, ...detalle(p, l.elegidas).map((d) => `  ${d}`), l.nota.trim() && `  Nota: ${l.nota.trim()}`]
        .filter(Boolean)
        .join("\n"),
    ];
  });
  const { consumo, zona, envio, propina, total } = cuentas(r, platos, pedido, datos);
  const extras = envio > 0 || propina > 0;
  const cobro = [
    extras && `Consumo: ${pesos(consumo)}`,
    datos.servicio === "domicilio" && zona && `Domicilio (${zona.nombre}): ${envio ? pesos(envio) : "gratis"}`,
    propina > 0 && `Propina voluntaria: ${pesos(propina)}`,
    datos.servicio === "mesa" && r.propina > 0 && datos.propina === "no" && "Sin propina",
    `Total: ${pesos(total)}`,
  ].filter(Boolean);
  const paga = soloNumero(datos.paga);
  const cliente = [
    datos.nombre.trim() && `Nombre: ${datos.nombre.trim()}`,
    datos.servicio === "domicilio" && `Dirección: ${[datos.direccion.trim(), datos.zona].filter(Boolean).join(", ")}`,
    datos.pago && `Pago: ${datos.pago}`,
    datos.pago.startsWith("Efectivo") && paga >= total && paga > 0 && `Paga con ${pesos(paga)} (cambio ${pesos(paga - total)})`,
    datos.nota.trim() && `Comentario: ${datos.nota.trim()}`,
    fueraDeHorario && "(Enviado fuera del horario de atención)",
  ].filter(Boolean);
  return [`Hola, ${r.nombre}. ${titulo}:`, ...articulos, cobro.join("\n"), cliente.join("\n")].filter(Boolean).join("\n\n");
}

/* ---------- Reservas ---------- */

const dosCifras = (n: number) => String(n).padStart(2, "0");

/** "AAAA-MM-DD" de una fecha, sumando días, sin enredos de zona horaria. */
export function sumarDias(fecha: string, dias: number) {
  const [a = 0, m = 1, d = 1] = fecha.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

export const diaDeLaSemana = (fecha: string) => new Date(`${fecha}T12:00:00Z`).getUTCDay();

export const hoyEnColombia = (ahora = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(ahora);

/**
 * Horas que se pueden reservar un día: cada media hora, hasta una hora antes de cerrar.
 * Para hoy, con al menos una hora de anticipación.
 */
export function horasDisponibles(horario: Franja[], fecha: string, hoy: string, ahora: number): string[] {
  const dia = diaDeLaSemana(fecha);
  const desde = fecha === hoy ? ahora + 60 : fecha < hoy ? Infinity : 0;
  const horas = new Set<number>();
  for (const f of horario.filter((item) => item.dias.includes(dia))) {
    for (let t = Math.ceil(minutos(f.abre) / 30) * 30; t <= minutos(f.cierra) - 60; t += 30) if (t >= desde) horas.add(t);
  }
  return [...horas].sort((a, b) => a - b).map((t) => `${dosCifras(Math.floor(t / 60))}:${dosCifras(t % 60)}`);
}

export function fechaLarga(fecha: string) {
  const texto = new Intl.DateTimeFormat("es-CO", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${fecha}T12:00:00Z`));
  return texto.replace(",", "");
}

export interface Reserva {
  fecha: string;
  hora: string;
  personas: number;
  nombre: string;
  nota: string;
}

export const mensajeReserva = (restaurante: string, r: Reserva) =>
  [
    `Hola, ${restaurante}. Quiero reservar una mesa:`,
    [`Fecha: ${fechaLarga(r.fecha)}`, `Hora: ${horaCorta(r.hora)}`, `Personas: ${r.personas}`, `A nombre de: ${r.nombre.trim()}`, r.nota.trim() && `Comentario: ${r.nota.trim()}`]
      .filter(Boolean)
      .join("\n"),
    "¿Me confirman, por favor?",
  ].join("\n\n");

/** El aviso de propina que la ley pide poner en la carta. */
export const avisoPropina = (nombre: string, porcentaje: number) =>
  `Propina voluntaria: ${nombre} sugiere una propina del ${porcentaje} % del consumo, que puedes aceptar, rechazar o cambiar. Se destina a las personas que prestan el servicio. Si no la quieres pagar o tienes un problema con ella, escribe a la Superintendencia de Industria y Comercio: contactenos@sic.gov.co.`;

/* ---------- Ayudas para pedir ---------- */

/** Cuántas unidades de un plato hay en el pedido, con cualquier opción. */
export const unidadesDe = (pedido: Linea[], id: string) => pedido.reduce((suma, l) => suma + (l.id === id ? l.cantidad : 0), 0);

/** Quita una unidad de un plato: de la última línea que se agregó. */
export function quitarUno(pedido: Linea[], id: string): Linea[] {
  const ultima = pedido.findLastIndex((l) => l.id === id);
  if (ultima < 0) return pedido;
  const linea = pedido[ultima]!;
  return linea.cantidad > 1 ? pedido.map((l, i) => (i === ultima ? { ...l, cantidad: l.cantidad - 1 } : l)) : pedido.filter((_, i) => i !== ultima);
}

/** Un plato que se agrega de un toque: no hay nada que obligue a elegir ni que ofrecer. */
export const esSencillo = (p: Plato) => !p.grupos?.length;

/**
 * "¿Algo más?": platos sencillos de las secciones marcadas para sugerir, primero de las que
 * todavía no están en el pedido. Nunca alcohol.
 */
export function sugerencias<P extends Plato>(
  platos: P[],
  secciones: Restaurante["secciones"],
  pedido: Linea[],
  cuantas = 6,
): P[] {
  const pedidos = new Set(pedido.map((l) => l.id));
  const conAlgo = new Set(platos.filter((p) => pedidos.has(p.id)).map((p) => p.seccion));
  const sugeribles = new Set(secciones.filter((s) => s.sugerir).map((s) => s.id));
  const candidatos = platos.filter((p) => sugeribles.has(p.seccion) && !p.alcohol && !pedidos.has(p.id) && esSencillo(p) && !p.horario && hayPlato(p));
  // Se alternan las secciones para no ofrecer cuatro bebidas seguidas.
  const porSeccion = [...sugeribles]
    .sort((a, b) => Number(conAlgo.has(a)) - Number(conAlgo.has(b)))
    .map((id) => candidatos.filter((p) => p.seccion === id));
  const mezcla: P[] = [];
  for (let i = 0; mezcla.length < candidatos.length; i++) for (const grupo of porSeccion) if (grupo[i]) mezcla.push(grupo[i]!);
  return mezcla.slice(0, cuantas);
}

/** Mensajes desde la mesa: llamar a alguien o pedir la cuenta. */
export function mensajeMesa(
  r: Pick<Restaurante, "nombre" | "propina">,
  mesa: string,
  pide: "atencion" | "cuenta",
  cuenta?: { pago: string; propina: Datos["propina"]; otraPropina: string },
) {
  if (pide === "atencion") return `Hola, ${r.nombre}. En la mesa ${mesa} necesitamos que alguien se acerque, por favor.`;
  const propina =
    r.propina > 0 &&
    (cuenta?.propina === "si"
      ? `Propina voluntaria: sí, ${r.propina} %`
      : cuenta?.propina === "otro"
        ? `Propina voluntaria: ${pesos(soloNumero(cuenta.otraPropina))}`
        : "Propina voluntaria: no");
  return [`Hola, ${r.nombre}. La mesa ${mesa} pide la cuenta, por favor.`, [cuenta?.pago && `Pago: ${cuenta.pago}`, propina].filter(Boolean).join("\n")]
    .filter(Boolean)
    .join("\n\n");
}
