import { Add01Icon, MinusSignIcon, Share08Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { alternar, enSuHorario, faltanPorElegir, hayPlato, MAXIMO_POR_LINEA, precioUnitario, textoHorario, type Elegidas, type Linea } from "../../restaurantes/pedido";
import type { PlatoListo, RestauranteListo } from "../../restaurantes/tipos";
import { enlaceWhatsApp, pesos } from "../../tiendas/pedido";
import { Foto, Icono } from "../tienda/ui";
import { Cifra } from "./comunes";
import Etiquetas from "./Etiquetas";

export default function FichaPlato({
  restaurante,
  plato,
  ahora,
  onAgregar,
  onCompartir,
}: {
  restaurante: RestauranteListo;
  plato: PlatoListo;
  ahora?: { dia: number; minutos: number };
  onAgregar: (linea: Linea) => void;
  onCompartir: (titulo: string, enlace: string) => void;
}) {
  const [elegidas, setElegidas] = useState<Elegidas>({});
  const [nota, setNota] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [señalado, setSeñalado] = useState<string>();
  const [encogida, setEncogida] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    raiz.current?.closest(".t-dialogo-caja")?.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  // Cuando el nombre se pierde de vista, pasa a una cabecera fija.
  useEffect(() => {
    const caja = raiz.current?.closest(".t-dialogo-caja");
    if (!caja || !titulo.current) return;
    const ojo = new IntersectionObserver(([e]) => setEncogida(!e!.isIntersecting && e!.boundingClientRect.top < e!.rootBounds!.top + 80), {
      root: caja,
      rootMargin: "-56px 0px 0px",
    });
    ojo.observe(titulo.current);
    return () => ojo.disconnect();
  }, []);

  const pedidos = restaurante.plan !== "perfil";
  const hay = hayPlato(plato);
  const aTiempo = !ahora || enSuHorario(plato, ahora.dia, ahora.minutos);
  // En las muestras se puede probar aunque no sea la hora.
  const sePuede = hay && (aTiempo || restaurante.muestra);
  const faltan = faltanPorElegir(plato, elegidas);
  const obligatorios = (plato.grupos ?? []).filter((g) => g.min > 0);
  const resueltos = obligatorios.filter((g) => (elegidas[g.id]?.length ?? 0) >= g.min).length;
  const total = precioUnitario(plato, elegidas) * cantidad;
  const enlace = `${window.location.origin}${window.location.pathname}#p=${plato.id}`;

  const irAlGrupo = (id: string) => raiz.current?.querySelector(`[data-grupo="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });

  const elegir = (grupoId: string, opcion: string) => {
    const nuevas = alternar(plato, elegidas, grupoId, opcion);
    setElegidas(nuevas);
    setSeñalado(undefined);
    const grupo = plato.grupos!.find((g) => g.id === grupoId)!;
    const antes = (elegidas[grupoId]?.length ?? 0) >= grupo.min;
    const ahoraSi = (nuevas[grupoId]?.length ?? 0) >= grupo.min;
    // Al responder una pregunta obligatoria, se pasa sola a la siguiente.
    if (grupo.min > 0 && !antes && ahoraSi) {
      const siguiente = obligatorios.find((g) => (nuevas[g.id]?.length ?? 0) < g.min);
      if (siguiente) window.setTimeout(() => irAlGrupo(siguiente.id), 180);
    }
  };

  const agregar = () => {
    if (faltan.length) {
      const primero = obligatorios.find((g) => g.nombre === faltan[0])!;
      setSeñalado(primero.id);
      irAlGrupo(primero.id);
      return;
    }
    onAgregar({ id: plato.id, elegidas, nota, cantidad });
  };

  return (
    <div className="r-ficha" ref={raiz}>
      <div className={encogida ? "r-cabecera r-visible" : "r-cabecera"} aria-hidden="true">
        <b>{plato.nombre}</b>
      </div>

      {plato.imagenes.length > 0 && (
        <div className="r-ficha-foto">
          <Foto producto={plato} tamanos="(min-width: 800px) 560px, 100vw" prisa nombre="prenda" />
        </div>
      )}
      <div className={plato.imagenes.length ? "r-ficha-cuerpo" : "r-ficha-cuerpo r-sin-foto"}>
        <div>
          <h2 ref={titulo}>{plato.nombre}</h2>
          <p className="t-precio t-precio-grande">{pesos(plato.precio)}</p>
        </div>
        {plato.descripcion && <p className="t-descripcion">{plato.descripcion}</p>}
        <Etiquetas etiquetas={plato.etiquetas} />
        {plato.horario && (
          <p className={aTiempo ? "r-aviso-horario" : "r-aviso-horario r-fuera"}>
            Se pide {textoHorario(plato.horario)}{!aTiempo && restaurante.muestra && " En esta muestra puedes probarlo igual."}
          </p>
        )}

        {pedidos &&
          plato.grupos?.map((g) => {
            const marcadas = elegidas[g.id] ?? [];
            const lleno = g.max > 1 && marcadas.length >= g.max;
            const resuelto = g.min > 0 && marcadas.length >= g.min;
            const pendiente = señalado === g.id;
            return (
              <fieldset key={g.id} data-grupo={g.id} className={["r-grupo", pendiente && "r-pendiente", resuelto && "r-resuelto"].filter(Boolean).join(" ")}>
                <legend>
                  <b>{g.nombre}</b>
                  <span>
                    {resuelto ? (
                      <>
                        <Icono icono={Tick02Icon} tam={14} /> Listo
                      </>
                    ) : g.min > 0 ? (
                      g.max > g.min ? `Elige de ${g.min} a ${g.max}` : "Obligatorio"
                    ) : g.max > 1 ? (
                      marcadas.length ? `${marcadas.length} de ${g.max}` : `Opcional, hasta ${g.max}`
                    ) : (
                      "Opcional"
                    )}
                  </span>
                </legend>
                <div>
                  {g.opciones.map((o) => {
                    const marcada = marcadas.includes(o.nombre);
                    return (
                      <label key={o.nombre}>
                        <input
                          type={g.max === 1 && g.min > 0 ? "radio" : "checkbox"}
                          name={`${plato.id}-${g.id}`}
                          checked={marcada}
                          disabled={o.agotada || (lleno && !marcada)}
                          onChange={() => elegir(g.id, o.nombre)}
                        />
                        <span>
                          {o.nombre}
                          {o.agotada && <small>Agotado</small>}
                        </span>
                        {o.precio ? <em>+ {pesos(o.precio)}</em> : null}
                      </label>
                    );
                  })}
                </div>
                {pendiente && (
                  <p className="t-error" role="alert">
                    Elige una opción para continuar.
                  </p>
                )}
              </fieldset>
            );
          })}

        {pedidos && sePuede && (
          <label className="t-campo">
            <span>Nota para la cocina (opcional)</span>
            <textarea rows={2} maxLength={140} placeholder="Ej.: bien tostado el pan" value={nota} onChange={(event) => setNota(event.target.value)} />
          </label>
        )}

        {plato.alergenos && plato.alergenos.length > 0 && (
          <p className="r-alergenos">
            <b>Contiene:</b> {plato.alergenos.join(", ")}. Si tienes alguna alergia, confírmalo antes de pedir.
          </p>
        )}

        <button type="button" className="t-texto-boton" onClick={() => onCompartir(plato.nombre, enlace)}>
          <Icono icono={Share08Icon} tam={17} /> Compartir este plato
        </button>
      </div>

      <div className="t-pie-ventana">
        {pedidos && sePuede ? (
          <>
            {obligatorios.length > 1 && (
              <span
                className="r-avance"
                role="progressbar"
                aria-label="Preguntas respondidas"
                aria-valuemin={0}
                aria-valuemax={obligatorios.length}
                aria-valuenow={resueltos}
              >
                {obligatorios.map((g) => (
                  <i key={g.id} className={(elegidas[g.id]?.length ?? 0) >= g.min ? "r-hecho" : undefined} />
                ))}
              </span>
            )}
            <div className="r-comprar">
              <div className="t-cantidad">
                <button type="button" onClick={() => setCantidad((n) => Math.max(1, n - 1))} aria-label="Uno menos" disabled={cantidad === 1}>
                  <Icono icono={MinusSignIcon} tam={16} />
                </button>
                <output aria-label="Cantidad" key={cantidad}>
                  {cantidad}
                </output>
                <button type="button" onClick={() => setCantidad((n) => Math.min(MAXIMO_POR_LINEA, n + 1))} aria-label="Uno más">
                  <Icono icono={Add01Icon} tam={16} />
                </button>
              </div>
              {/* El botón dice qué falta; cuando no falta nada, cuánto es. */}
              <button type="button" className={faltan.length ? "t-boton r-falta" : "t-boton t-boton-marca r-lista"} onClick={agregar}>
                {faltan.length ? (
                  <span>Elige: {faltan[0]}</span>
                ) : (
                  <span>
                    Agregar · <Cifra valor={total} />
                  </span>
                )}
              </button>
            </div>
          </>
        ) : (
          <a
            className="t-boton t-boton-marca"
            href={enlaceWhatsApp(restaurante.whatsapp, `Hola, ${restaurante.nombre}. Quiero preguntar por: ${plato.nombre}.`)}
            target="_blank"
            rel="noopener"
          >
            <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
            {!hay ? "Agotado hoy: preguntar" : "Preguntar por WhatsApp"}
          </a>
        )}
      </div>
    </div>
  );
}
