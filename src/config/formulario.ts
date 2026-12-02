/** Lo que se le manda a un servicio de formularios (Web3Forms, Formspree…) y cómo se reconoce el correo basura. */

export interface Respuesta {
  nombre?: string;
  correo?: string;
  negocio?: string;
  tipo?: string;
  plan?: string;
  mensaje?: string;
  /** Casilla de aceptación: llega «on» si se marcó. */
  acepto?: string;
  /** Campo trampa: las personas no lo ven; los programas que llenan todo, sí. */
  sitio?: string;
}

/** Los programas que llenan todos los campos delatan el correo basura. */
export const esBasura = (datos: Respuesta) => Boolean(datos.sitio?.trim());

/**
 * Cuerpo que se envía. Además de los campos propios lleva los nombres que esos servicios
 * esperan: `email` para poder responder con «Responder» y `subject` para el asunto.
 */
export function armarCuerpo(datos: Respuesta, campos: Record<string, string> = {}, version = "", ahora = new Date()) {
  const { sitio: _trampa, acepto, ...visibles } = datos;
  return {
    ...campos,
    ...visibles,
    // Constancia de la autorización: qué aceptó, cuándo y qué versión de los textos.
    autorizacion: acepto ? `Aceptó los términos y la política de privacidad${version ? ` (versión ${version})` : ""}` : "No aceptó",
    fecha_autorizacion: ahora.toISOString(),
    email: visibles.correo,
    subject: `Quiero mi página: ${visibles.negocio?.trim() || "sin nombre"}`,
    from_name: visibles.nombre,
  };
}

/** Asunto y texto del correo que se abre cuando no hay servicio conectado. */
export function armarCorreo(datos: Respuesta, version = "") {
  const completo = armarCuerpo(datos, {}, version);
  const cuerpo = Object.entries(completo)
    .filter(([clave]) => !["email", "subject", "from_name"].includes(clave))
    .map(([clave, valor]) => `${clave}: ${valor}`)
    .join("\n");
  return { asunto: completo.subject, cuerpo };
}
