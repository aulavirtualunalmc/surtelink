import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { useState, type SyntheticEvent } from "react";
import { diaDeLaSemana, hoyEnColombia, horasDisponibles, mensajeReserva, sumarDias } from "../../restaurantes/pedido";
import type { RestauranteListo } from "../../restaurantes/tipos";
import { ahoraEnColombia, enlaceWhatsApp, horaCorta } from "../../tiendas/pedido";
import { Icono } from "../tienda/ui";

const corto = (fecha: string) => {
  const d = new Date(`${fecha}T12:00:00Z`);
  const parte = (opciones: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es-CO", { timeZone: "UTC", ...opciones }).format(d).replace(".", "");
  return { dia: parte({ weekday: "short" }), numero: d.getUTCDate(), mes: parte({ month: "short" }) };
};

export default function Reserva({ restaurante }: { restaurante: RestauranteListo }) {
  // Esta ventana solo existe en el navegador: la hora actual se puede leer al pintar.
  const hoy = hoyEnColombia();
  const ahora = ahoraEnColombia().minutos;
  const fechas = Array.from({ length: 21 }, (_, i) => sumarDias(hoy, i))
    .filter((f) => horasDisponibles(restaurante.horario, f, hoy, ahora).length > 0)
    .slice(0, 14);
  const maximo = restaurante.reservas?.maximo ?? 8;

  const [fecha, setFecha] = useState(fechas[0] ?? "");
  const [hora, setHora] = useState("");
  const [personas, setPersonas] = useState(2);
  const [nombre, setNombre] = useState("");
  const [nota, setNota] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [lista, setLista] = useState(false);

  const horas = fecha ? horasDisponibles(restaurante.horario, fecha, hoy, ahora) : [];
  const completa = Boolean(fecha && horas.includes(hora) && nombre.trim());
  const mensaje = mensajeReserva(restaurante.nombre, { fecha, hora, personas, nombre, nota });
  const enlace = enlaceWhatsApp(restaurante.whatsapp, mensaje);

  const enviar = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIntentado(true);
    if (!completa) {
      const formulario = event.currentTarget;
      requestAnimationFrame(() => formulario.querySelector("[role=alert]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    if (restaurante.muestra) return setLista(true);
    window.location.href = enlace;
  };

  if (lista) {
    return (
      <div className="t-bolsa">
        <h2>Así te llega la reserva</h2>
        <p className="t-suave">La recibes en tu WhatsApp y respondes para confirmarla.</p>
        <div className="t-chat">
          <p>{mensaje}</p>
        </div>
        <a className="t-boton t-boton-marca" href={enlace} target="_blank" rel="noopener">
          <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
          Probar en WhatsApp
        </a>
        <button type="button" className="t-boton t-boton-linea" onClick={() => setLista(false)}>
          Cambiar datos
        </button>
      </div>
    );
  }

  return (
    <form className="t-bolsa" onSubmit={enviar} noValidate>
      <h2>Reservar mesa</h2>

      <fieldset>
        <legend>¿Qué día?</legend>
        <div className="t-opciones r-fechas">
          {fechas.map((f) => {
            const t = corto(f);
            return (
              <label key={f} className="r-fecha">
                <input
                  type="radio"
                  name="fecha"
                  checked={fecha === f}
                  onChange={() => {
                    setFecha(f);
                    if (!horasDisponibles(restaurante.horario, f, hoy, ahora).includes(hora)) setHora("");
                  }}
                />
                <span>
                  <small>{f === hoy ? "Hoy" : f === sumarDias(hoy, 1) ? "Mañana" : t.dia}</small>
                  <b>{t.numero}</b>
                  <small>{t.mes}</small>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend>¿A qué hora?</legend>
        <div className="t-opciones r-horas" key={diaDeLaSemana(fecha || hoy)}>
          {horas.map((h) => (
            <label key={h} className="t-chip">
              <input type="radio" name="hora" checked={hora === h} onChange={() => setHora(h)} />
              <span>{horaCorta(h)}</span>
            </label>
          ))}
        </div>
        {intentado && !horas.includes(hora) && (
          <p className="t-error" role="alert">
            Elige la hora.
          </p>
        )}
      </fieldset>

      <div className="r-personas">
        <span>Personas</span>
        <div className="t-cantidad">
          <button type="button" aria-label="Una persona menos" disabled={personas === 1} onClick={() => setPersonas((n) => n - 1)}>
            <Icono icono={MinusSignIcon} tam={16} />
          </button>
          <output aria-label="Personas">{personas}</output>
          <button type="button" aria-label="Una persona más" disabled={personas === maximo} onClick={() => setPersonas((n) => n + 1)}>
            <Icono icono={Add01Icon} tam={16} />
          </button>
        </div>
      </div>
      {personas === maximo && <p className="t-suave">Para grupos más grandes, escríbenos.</p>}

      <div className="t-grupo">
        <label className="t-campo">
          <span>A nombre de</span>
          <input autoComplete="name" value={nombre} aria-invalid={intentado && !nombre.trim()} onChange={(event) => setNombre(event.target.value)} />
          {intentado && !nombre.trim() && (
            <small className="t-error" role="alert">
              Escribe un nombre.
            </small>
          )}
        </label>
        <label className="t-campo">
          <span>¿Algo que debamos saber? (opcional)</span>
          <input maxLength={120} placeholder="Cumpleaños, silla para bebé…" value={nota} onChange={(event) => setNota(event.target.value)} />
        </label>
      </div>

      <p className="t-suave t-centro">La reserva queda confirmada cuando el restaurante te responda.</p>

      <div className="t-pie-ventana">
        <button type="submit" className="t-boton t-boton-marca">
          <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
          {restaurante.muestra ? "Ver cómo llega la reserva" : "Pedir la reserva por WhatsApp"}
        </button>
      </div>
    </form>
  );
}
