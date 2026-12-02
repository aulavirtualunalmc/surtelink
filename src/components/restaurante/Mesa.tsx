import { useState, type SyntheticEvent } from "react";
import { mensajeMesa, soloNumero, type Datos } from "../../restaurantes/pedido";
import type { RestauranteListo } from "../../restaurantes/tipos";
import { enlaceWhatsApp } from "../../tiendas/pedido";
import { Listo, Propina, vibrar } from "./comunes";

/** Desde el QR de la mesa: llamar a alguien o pedir la cuenta. */
export default function Mesa({ restaurante, mesa, pide }: { restaurante: RestauranteListo; mesa: string; pide: "atencion" | "cuenta" }) {
  const [pago, setPago] = useState("");
  const [propina, setPropina] = useState<{ propina: Datos["propina"]; otraPropina: string }>({ propina: "", otraPropina: "" });
  const [falta, setFalta] = useState(false);
  const [lista, setLista] = useState(false);

  const mensaje = mensajeMesa(restaurante, mesa, pide, { pago, ...propina });
  const enlace = enlaceWhatsApp(restaurante.whatsapp, mensaje);
  const cuenta = pide === "cuenta";

  const enviar = (event: SyntheticEvent) => {
    event.preventDefault();
    const sinRespuesta = !propina.propina || (propina.propina === "otro" && !soloNumero(propina.otraPropina));
    if (cuenta && restaurante.propina > 0 && sinRespuesta) return setFalta(true);
    vibrar();
    if (restaurante.muestra) return setLista(true);
    window.location.href = enlace;
  };

  if (lista) {
    return (
      <div className="t-bolsa r-paso-adelante">
        <h2>Así llega el aviso</h2>
        <Listo />
        <div className="t-chat">
          <p>{mensaje}</p>
        </div>
        <a className="t-boton t-boton-marca" href={enlace} target="_blank" rel="noopener">
          <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
          Probar en WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form className="t-bolsa" onSubmit={enviar} noValidate>
      <h2>{cuenta ? "Pedir la cuenta" : "Llamar al mesero"}</h2>
      <p className="t-suave">
        {cuenta ? `Avisamos que la mesa ${mesa} quiere pagar.` : `Avisamos que en la mesa ${mesa} necesitan a alguien.`}
      </p>
      {cuenta && (
        <>
          <fieldset>
            <legend>¿Cómo vas a pagar? (opcional)</legend>
            <div className="t-opciones">
              {restaurante.pagos.map((p) => (
                <label key={p} className="t-chip">
                  <input type="checkbox" checked={pago === p} onChange={() => setPago(pago === p ? "" : p)} />
                  <span>{p}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {restaurante.propina > 0 && (
            <fieldset>
              <legend>¿Quieres incluir la propina voluntaria?</legend>
              <Propina
                porcentaje={restaurante.propina}
                valor={propina.propina}
                otra={propina.otraPropina}
                onCambiar={(cambio) => {
                  setPropina((actual) => ({ ...actual, ...cambio }));
                  setFalta(false);
                }}
              />
              {falta && (
                <small className="t-error" role="alert">
                  Dinos si quieres incluir la propina.
                </small>
              )}
            </fieldset>
          )}
        </>
      )}
      <button type="submit" className="t-boton t-boton-marca">
        <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
        {restaurante.muestra ? "Ver cómo llega el aviso" : cuenta ? "Pedir la cuenta" : "Avisar por WhatsApp"}
      </button>
    </form>
  );
}
