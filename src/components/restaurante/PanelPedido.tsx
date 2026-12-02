import { Add01Icon, ArrowLeft01Icon, ArrowRight01Icon, Delete02Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import {
  agregar,
  cambiarCantidad,
  claveDe,
  cuentas,
  detalle,
  mensajePedido,
  precioUnitario,
  revisarPedido,
  sugerencias,
  type Datos,
  type Errores,
  type Linea,
} from "../../restaurantes/pedido";
import type { RestauranteListo, Servicio } from "../../restaurantes/tipos";
import { enlaceWhatsApp, pesos } from "../../tiendas/pedido";
import { Foto, Icono } from "../tienda/ui";
import { Cifra, Listo, Minimo, Propina, vibrar } from "./comunes";

export const NOMBRE_SERVICIO: Record<Servicio, string> = { mesa: "En la mesa", domicilio: "Domicilio", recoger: "Para recoger" };

type Paso = "carrito" | "datos" | "muestra" | "enviado";

/** Dónde va la persona: pedido, datos y envío. */
function Pasos({ actual }: { actual: number }) {
  return (
    <ol className="r-pasos" aria-label={`Paso ${actual + 1} de 3`}>
      {["Pedido", "Datos", "Enviar"].map((nombre, i) => (
        <li key={nombre} className={i < actual ? "r-hecho" : i === actual ? "r-actual" : undefined} aria-current={i === actual ? "step" : undefined}>
          <i aria-hidden="true" />
          {nombre}
        </li>
      ))}
    </ol>
  );
}

export default function PanelPedido({
  restaurante,
  pedido,
  datos,
  cerrado,
  onPedido,
  onDatos,
  onSeguir,
  onEnviado,
}: {
  restaurante: RestauranteListo;
  pedido: Linea[];
  datos: Datos;
  /** El local está cerrado en este momento. */
  cerrado: boolean;
  onPedido: (cambio: (actual: Linea[]) => Linea[]) => void;
  onDatos: (datos: Datos) => void;
  onSeguir: () => void;
  /** El pedido salió (o se mostró cómo saldría): sirve para ofrecer repetirlo. */
  onEnviado: (pedido: Linea[]) => void;
}) {
  const [paso, setPaso] = useState<Paso>("carrito");
  /** Hacia dónde se desliza el contenido al cambiar de paso. */
  const [atras, setAtras] = useState(false);
  const [quitada, setQuitada] = useState<Linea>();
  const [saliendo, setSaliendo] = useState<string>();
  const [errores, setErrores] = useState<Errores>({});
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    raiz.current?.closest(".t-dialogo-caja")?.scrollTo({ top: 0, behavior: "instant" });
  }, [paso]);

  const ir = (nuevo: Paso, haciaAtras = false) => {
    setAtras(haciaAtras);
    setErrores({});
    setPaso(nuevo);
  };

  const deshacer = quitada && (
    <p className="t-deshacer" role="status">
      <span>Quitaste {restaurante.platos.find((p) => p.id === quitada.id)?.nombre}.</span>
      <button
        type="button"
        onClick={() => {
          onPedido((actual) => [...actual, quitada]);
          setQuitada(undefined);
        }}
      >
        Deshacer
      </button>
    </p>
  );

  if (!pedido.length) {
    return (
      <div className="t-bolsa t-vacia" ref={raiz}>
        <h2>Tu pedido está vacío</h2>
        <p>Elige algo de la carta para empezar.</p>
        {deshacer}
        <button type="button" className="t-boton t-boton-marca" onClick={onSeguir}>
          Ver la carta
        </button>
      </div>
    );
  }

  const c = cuentas(restaurante, restaurante.platos, pedido, datos);
  const mensaje = mensajePedido(restaurante, restaurante.platos, pedido, datos, cerrado);
  const enlace = enlaceWhatsApp(restaurante.whatsapp, mensaje);
  const domicilio = datos.servicio === "domicilio";
  const tiempo = domicilio ? restaurante.domicilio?.tiempo : datos.servicio === "recoger" ? restaurante.recoger?.tiempo : undefined;

  const cambiar = (cambio: Partial<Datos>) => {
    onDatos({ ...datos, ...cambio });
    setErrores({});
  };

  const quitar = (linea: Linea, clave: string) => {
    if (linea.cantidad > 1) return onPedido((actual) => cambiarCantidad(actual, clave, linea.cantidad - 1));
    // La línea se encoge antes de irse.
    setSaliendo(clave);
    window.setTimeout(() => {
      setQuitada(linea);
      setSaliendo(undefined);
      onPedido((actual) => cambiarCantidad(actual, clave, 0));
    }, 230);
  };

  const enviar = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const faltan = revisarPedido(restaurante, restaurante.platos, pedido, datos);
    setErrores(faltan);
    if (Object.keys(faltan).length) {
      const formulario = event.currentTarget;
      // Después de pintar los avisos, se va al primero.
      requestAnimationFrame(() => {
        const aviso = formulario.querySelector<HTMLElement>("[role=alert]");
        aviso?.scrollIntoView({ block: "center", behavior: "smooth" });
        aviso?.closest("label, fieldset")?.querySelector<HTMLElement>("input, select")?.focus({ preventScroll: true });
      });
      return;
    }
    vibrar();
    onEnviado(pedido);
    // En las muestras se enseña primero cómo le llega el pedido al negocio.
    if (restaurante.muestra) return ir("muestra");
    ir("enviado");
    window.location.href = enlace;
  };

  if (paso === "muestra" || paso === "enviado") {
    return (
      <div className="t-bolsa r-paso-adelante" ref={raiz} key="final">
        <h2>{paso === "muestra" ? "Así te llega el pedido" : "Falta un toque"}</h2>
        <Listo />
        <ol className="r-siguiente">
          <li>{paso === "muestra" ? "El cliente toca «enviar» en WhatsApp." : "Toca «enviar» en WhatsApp."}</li>
          <li>El restaurante confirma.</li>
          <li>{tiempo ? `Llega o queda listo en ${tiempo}.` : "La cocina lo prepara."}</li>
        </ol>
        <div className="t-chat">
          <p>{mensaje}</p>
        </div>
        <a className="t-boton t-boton-marca" href={enlace} target="_blank" rel="noopener">
          <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
          {paso === "muestra" ? "Probar en WhatsApp" : "Abrir WhatsApp otra vez"}
        </a>
        <button type="button" className="t-boton t-boton-linea" onClick={() => ir("datos", true)}>
          Volver al pedido
        </button>
        <button
          type="button"
          className="t-texto-boton"
          onClick={() => {
            onPedido(() => []);
            onSeguir();
          }}
        >
          {paso === "muestra" ? "Terminar y vaciar" : "Ya lo envié, vaciar mi pedido"}
        </button>
      </div>
    );
  }

  if (paso === "carrito") {
    const ofrecer = sugerencias(restaurante.platos, restaurante.secciones, pedido);
    const falta = c.faltaParaMinimo;
    return (
      <div className={atras ? "t-bolsa r-columna r-paso-atras" : "t-bolsa r-columna"} ref={raiz} key="carrito">
        <h2>Tu pedido</h2>
        <Pasos actual={0} />
        {cerrado && <p className="r-cerrado">Estamos cerrados. Puedes enviar el pedido y el restaurante te confirma al abrir.</p>}
        {deshacer}

        <ul className="t-lineas">
          {pedido.map((linea) => {
            const plato = restaurante.platos.find((p) => p.id === linea.id)!;
            const clave = claveDe(linea);
            const ultima = linea.cantidad === 1;
            return (
              <li key={clave} className={[!plato.imagenes.length && "r-sin-foto", saliendo === clave && "r-saliendo"].filter(Boolean).join(" ") || undefined}>
                {plato.imagenes.length > 0 && (
                  <span className="t-linea-foto">
                    <Foto producto={plato} tamanos="68px" />
                  </span>
                )}
                <div>
                  <b>{plato.nombre}</b>
                  {detalle(plato, linea.elegidas).map((d) => (
                    <small key={d}>{d}</small>
                  ))}
                  {linea.nota.trim() && <small>«{linea.nota.trim()}»</small>}
                  <span>
                    <Cifra valor={precioUnitario(plato, linea.elegidas) * linea.cantidad} />
                  </span>
                </div>
                <div className="t-cantidad">
                  <button type="button" aria-label={ultima ? `Quitar ${plato.nombre}` : `Quitar uno de ${plato.nombre}`} onClick={() => quitar(linea, clave)}>
                    <Icono icono={ultima ? Delete02Icon : MinusSignIcon} tam={16} />
                  </button>
                  <output key={linea.cantidad}>{linea.cantidad}</output>
                  <button type="button" aria-label={`Agregar uno de ${plato.nombre}`} onClick={() => onPedido((actual) => cambiarCantidad(actual, clave, linea.cantidad + 1))}>
                    <Icono icono={Add01Icon} tam={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <button type="button" className="t-texto-boton" onClick={onSeguir}>
          Agregar algo más
        </button>

        {ofrecer.length > 0 && (
          <section className="r-antojos" aria-label="¿Algo más?">
            <h3>¿Algo más?</h3>
            <ul>
              {ofrecer.map((p) => (
                <li key={p.id}>
                  {p.imagenes.length > 0 && <Foto producto={p} tamanos="120px" />}
                  <span>{p.nombre}</span>
                  <b>{pesos(p.precio)}</b>
                  <button
                    type="button"
                    aria-label={`Sumar ${p.nombre}`}
                    onClick={() => {
                      vibrar();
                      onPedido((actual) => agregar(actual, { id: p.id, elegidas: {}, nota: "", cantidad: 1 }));
                    }}
                  >
                    <Icono icono={Add01Icon} tam={17} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {restaurante.servicios.length > 1 && (
          <fieldset>
            <legend>¿Cómo lo quieres?</legend>
            <div className="t-opciones">
              {restaurante.servicios.map((s) => (
                <label key={s} className="t-chip">
                  <input type="radio" name="servicio" checked={datos.servicio === s} onChange={() => cambiar({ servicio: s })} />
                  <span>{NOMBRE_SERVICIO[s]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {tiempo && <p className="t-suave">Tiempo aproximado: {tiempo}.</p>}

        <div className="t-pie-ventana">
          {domicilio && <Minimo consumo={c.consumo} minimo={restaurante.domicilio?.minimo ?? 0} />}
          <div className="t-total">
            <span>
              Consumo{domicilio && <small>El domicilio se suma según tu barrio</small>}
            </span>
            <b>
              <Cifra valor={c.consumo} />
            </b>
          </div>
          <button type="button" className="t-boton t-boton-marca" disabled={falta > 0} onClick={() => ir("datos")}>
            Continuar <Icono icono={ArrowRight01Icon} tam={18} />
          </button>
        </div>
      </div>
    );
  }

  const error = (campo: keyof Errores) =>
    errores[campo] && (
      <small className="t-error" role="alert">
        {errores[campo]}
      </small>
    );

  const texto = (campo: "mesa" | "nombre" | "direccion" | "paga", etiqueta: string, extra: Record<string, string> = {}) => (
    <label className="t-campo">
      <span>{etiqueta}</span>
      <input value={datos[campo]} aria-invalid={Boolean(errores[campo])} onChange={(event) => cambiar({ [campo]: event.target.value })} {...extra} />
      {error(campo)}
    </label>
  );

  return (
    <div ref={raiz} className="r-contenedor" key="datos">
      <form className={atras ? "t-bolsa r-paso-atras" : "t-bolsa r-paso-adelante"} onSubmit={enviar} noValidate>
        <h2>
          <button type="button" className="r-volver" onClick={() => ir("carrito", true)} aria-label="Volver a tu pedido">
            <Icono icono={ArrowLeft01Icon} />
          </button>
          {NOMBRE_SERVICIO[datos.servicio]}
        </h2>
        <Pasos actual={1} />

        {domicilio && (
          <fieldset>
            <legend>¿En qué barrio estás?</legend>
            <div className="t-opciones">
              {restaurante.domicilio?.zonas.map((z) => (
                <label key={z.nombre} className="t-chip">
                  <input type="radio" name="zona" checked={datos.zona === z.nombre} onChange={() => cambiar({ zona: z.nombre })} />
                  <span>
                    {z.nombre} · {z.valor ? pesos(z.valor) : "gratis"}
                  </span>
                </label>
              ))}
            </div>
            {error("zona")}
          </fieldset>
        )}

        <div className="t-grupo">
          {datos.servicio === "mesa" && texto("mesa", "Número de mesa", { inputMode: "numeric" })}
          {texto("nombre", datos.servicio === "mesa" ? "Tu nombre (opcional)" : "Tu nombre", { autoComplete: "name" })}
          {domicilio && texto("direccion", "Dirección y señas", { autoComplete: "street-address" })}
        </div>

        <fieldset>
          <legend>¿Cómo vas a pagar? (opcional)</legend>
          <div className="t-opciones">
            {restaurante.pagos.map((pago) => (
              <label key={pago} className="t-chip">
                <input type="checkbox" checked={datos.pago === pago} onChange={() => cambiar({ pago: datos.pago === pago ? "" : pago })} />
                <span>{pago}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {datos.pago.startsWith("Efectivo") && (
          <div className="t-grupo r-surge">{texto("paga", "¿Con cuánto pagas? (para llevar el cambio)", { inputMode: "numeric", placeholder: "Ej.: 100.000" })}</div>
        )}

        {datos.servicio === "mesa" && restaurante.propina > 0 && (
          <fieldset>
            <legend>¿Quieres incluir la propina voluntaria?</legend>
            <Propina porcentaje={restaurante.propina} valor={datos.propina} otra={datos.otraPropina} onCambiar={cambiar} />
            {error("propina")}
          </fieldset>
        )}

        <label className="t-campo">
          <span>Comentario (opcional)</span>
          <textarea rows={2} maxLength={200} value={datos.nota} onChange={(event) => cambiar({ nota: event.target.value })} />
        </label>

        <p className="t-suave t-centro">Aquí no pagas: el restaurante confirma tu pedido por chat.</p>

        <div className="t-pie-ventana">
          {errores.minimo && (
            <p className="t-error t-centro" role="alert">
              {errores.minimo}
            </p>
          )}
          {(c.envio > 0 || c.propina > 0) && (
            <dl className="r-cuentas">
              <div>
                <dt>Consumo</dt>
                <dd>{pesos(c.consumo)}</dd>
              </div>
              {c.envio > 0 && (
                <div>
                  <dt>Domicilio</dt>
                  <dd>{pesos(c.envio)}</dd>
                </div>
              )}
              {c.propina > 0 && (
                <div>
                  <dt>Propina voluntaria</dt>
                  <dd>{pesos(c.propina)}</dd>
                </div>
              )}
            </dl>
          )}
          <div className="t-total">
            <span>
              Total{domicilio && !c.zona && <small>Elige tu barrio para sumar el domicilio</small>}
            </span>
            <b>
              <Cifra valor={c.total} />
            </b>
          </div>
          <button type="submit" className="t-boton t-boton-marca">
            <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
            {restaurante.muestra ? "Ver cómo llega el pedido" : "Enviar pedido por WhatsApp"}
          </button>
        </div>
      </form>
    </div>
  );
}
