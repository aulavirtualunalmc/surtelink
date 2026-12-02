import { AlertCircleIcon, CheckmarkCircle02Icon, SentIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState, type SubmitEvent } from "react";
import { armarCorreo, armarCuerpo, esBasura, type Respuesta } from "../../config/formulario";

interface Props {
  endpoint: string;
  campos?: Record<string, string>;
  email: string;
  /** Versión de los textos legales que acepta quien envía. */
  version?: string;
  plans: { id: string; name: string }[];
}

type Status = { kind: "idle" | "sending" } | { kind: "ok" | "error"; message: string };

const kinds = ["Tienda", "Comida", "Servicios", "Creador/a de contenido", "Otro"];

export default function ContactForm({ endpoint, campos, email, version, plans }: Props) {
  const [plan, setPlan] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // Los botones de planes y plantillas dejan elegida la opción en el formulario.
  useEffect(() => {
    const read = () => setPlan(document.documentElement.dataset.plan ?? "");
    read();
    window.addEventListener("plan-select", read);
    return () => window.removeEventListener("plan-select", read);
  }, []);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Respuesta;

    // El correo basura cree que se envió; a ti no te llega nada.
    if (esBasura(data)) {
      form.reset();
      setStatus({ kind: "ok", message: "Recibimos tu solicitud. Te responderemos pronto." });
      return;
    }

    // La casilla es obligatoria en pantalla; esto cubre a quien se la salte.
    if (!data.acepto) {
      setStatus({ kind: "error", message: "Para enviar, acepta los términos y la política de privacidad." });
      return;
    }

    if (endpoint) {
      setStatus({ kind: "sending" });
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(armarCuerpo(data, campos, version)),
        });
        const respuesta = (await response.json().catch(() => null)) as { success?: boolean } | null;
        // Algunos servicios responden 200 aunque rechacen el envío.
        if (!response.ok || respuesta?.success === false) throw new Error(String(response.status));
        form.reset();
        setPlan("");
        setStatus({ kind: "ok", message: "Recibimos tu solicitud. Te responderemos pronto." });
      } catch {
        setStatus({ kind: "error", message: "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo." });
      }
      return;
    }

    if (email) {
      const { asunto, cuerpo } = armarCorreo(data, version);
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
      setStatus({ kind: "ok", message: "Abrimos tu aplicación de correo. Envía el mensaje para terminar." });
      return;
    }

    setStatus({
      kind: "error",
      message: "El formulario todavía no está conectado, así que no se envió nada.",
    });
  };

  return (
    <form className="form" onSubmit={submit}>
      {/* Campo trampa para el correo basura: no es para personas. */}
      <input
        name="sitio"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />
      <div className="form-row">
        <label>
          Tu nombre
          <input name="nombre" autoComplete="name" required placeholder="Ana Pérez" />
        </label>
        <label>
          Correo
          <input name="correo" type="email" autoComplete="email" required placeholder="ana@correo.com" />
        </label>
      </div>
      <div className="form-row">
        <label>
          Nombre del negocio
          <input name="negocio" autoComplete="organization" required placeholder="Mi negocio" />
        </label>
        <label>
          Tipo de negocio
          <select name="tipo" defaultValue={kinds[0]}>
            {kinds.map((kind) => (
              <option key={kind}>{kind}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        ¿Qué te interesa?
        <select name="plan" value={plan} onChange={(event) => setPlan(event.target.value)}>
          <option value="">Todavía no lo sé</option>
          {plans.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
          {plan && !plans.some((item) => item.name === plan) && <option value={plan}>{plan}</option>}
        </select>
      </label>
      <label>
        Cuéntanos qué vendes
        <textarea name="mensaje" rows={4} placeholder="Vendo ropa y hoy envío el catálogo en PDF…" />
      </label>
      <label className="form-acepto">
        <input name="acepto" type="checkbox" required />
        <span>
          Acepto los <a href="/terminos" target="_blank" rel="noopener">términos y condiciones</a> y autorizo el tratamiento de mis datos según la{" "}
          <a href="/privacidad" target="_blank" rel="noopener">política de privacidad</a>.
        </span>
      </label>
      <button type="submit" className="btn btn-primary btn-lg" disabled={status.kind === "sending"}>
        <HugeiconsIcon icon={SentIcon} size={18} aria-hidden="true" />
        {status.kind === "sending" ? "Enviando…" : "Quiero mi página"}
      </button>
      <div aria-live="polite">
        {(status.kind === "ok" || status.kind === "error") && (
          <p className="form-status" data-kind={status.kind}>
            <HugeiconsIcon
              icon={status.kind === "ok" ? CheckmarkCircle02Icon : AlertCircleIcon}
              size={18}
              aria-hidden="true"
            />
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
