import { ArrowDown01Icon, ArrowExpand01Icon, ArrowLeft01Icon, ArrowRight01Icon, RulerIcon, Share08Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { similares } from "../../tiendas/catalogo";
import { descuento, disponible, enlaceWhatsApp, mensajeConsulta, pesos, tallaDisponible, type Linea } from "../../tiendas/pedido";
import type { ProductoListo, TiendaLista } from "../../tiendas/tipos";
import { Corazon, Foto, Icono } from "./ui";

function Acordeon({ titulo, children }: { titulo: ReactNode; children: ReactNode }) {
  return (
    <details className="t-acordeon">
      <summary>
        {titulo}
        <Icono icono={ArrowDown01Icon} tam={16} />
      </summary>
      <div>{children}</div>
    </details>
  );
}

function Galeria({ producto, onAmpliar }: { producto: ProductoListo; onAmpliar: (foto: number) => void }) {
  const pista = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const total = producto.imagenes.length;

  const ir = (foto: number) => {
    const el = pista.current;
    if (el) el.scrollTo({ left: el.clientWidth * ((foto + total) % total), behavior: "smooth" });
  };

  return (
    <div className="t-ficha-fotos">
      <div
        className="t-galeria"
        ref={pista}
        onScroll={(event) => setActual(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
      >
        {producto.imagenes.map((imagen, i) => (
          <button type="button" key={imagen.src} onClick={() => onAmpliar(i)} aria-label={`Ampliar foto ${i + 1} de ${total}`}>
            <Foto
              producto={producto}
              indice={i}
              tamanos="(min-width: 800px) 460px, 100vw"
              prisa={i === 0}
              // Viaja la foto que se está viendo.
              nombre={i === actual ? "prenda" : undefined}
            />
          </button>
        ))}
      </div>
      <span className="t-ampliar" aria-hidden="true">
        <Icono icono={ArrowExpand01Icon} tam={16} />
      </span>
      {total > 1 && (
        <>
          <button type="button" className="t-flecha t-flecha-antes" onClick={() => ir(actual - 1)} aria-label="Foto anterior">
            <Icono icono={ArrowLeft01Icon} />
          </button>
          <button type="button" className="t-flecha t-flecha-despues" onClick={() => ir(actual + 1)} aria-label="Foto siguiente">
            <Icono icono={ArrowRight01Icon} />
          </button>
          <div className="t-puntos">
            {producto.imagenes.map((imagen, i) => (
              <button type="button" key={imagen.src} aria-current={actual === i} aria-label={`Foto ${i + 1}`} onClick={() => ir(i)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Ficha({
  tienda,
  producto,
  tallaRecordada,
  guardado,
  totalPedido,
  onAgregar,
  onGuardar,
  onCompartir,
  onAmpliar,
  onOtro,
  onVerPedido,
  onSeguir,
}: {
  tienda: TiendaLista;
  producto: ProductoListo;
  tallaRecordada: string;
  guardado: boolean;
  totalPedido: number;
  onAgregar: (linea: Linea) => void;
  onGuardar: () => void;
  onCompartir: (titulo: string, enlace: string) => void;
  onAmpliar: (foto: number) => void;
  onOtro: (id: string) => void;
  onVerPedido: () => void;
  onSeguir: () => void;
}) {
  const tallas = producto.tallas ?? [];
  const libres = tallas.filter((t) => tallaDisponible(producto, t));
  // Se propone la talla que la persona eligió antes.
  const [talla, setTalla] = useState(libres.length === 1 ? libres[0] : libres.find((t) => t === tallaRecordada));
  const [color, setColor] = useState(producto.colores?.[0]?.nombre);
  const [faltaTalla, setFaltaTalla] = useState(false);
  const [agregado, setAgregado] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  // Al pasar a otra prenda, la ficha empieza arriba.
  useLayoutEffect(() => {
    raiz.current?.closest(".t-dialogo-caja")?.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const pedidos = tienda.plan !== "perfil";
  const hay = disponible(producto);
  const rebaja = descuento(producto);
  const otros = similares(producto, tienda.productos);
  // La ficha solo se abre en el navegador, así que window existe.
  const enlace = `${window.location.origin}/tienda/${tienda.slug}/${producto.id}/`;
  const consulta = hay
    ? mensajeConsulta(tienda.nombre, producto, enlace)
    : `Hola, ${tienda.nombre}. ¿Me avisan cuando vuelva ${producto.nombre}?\n${enlace}`;

  /** Si falta la talla, se pregunta abajo, junto al botón; al elegirla queda agregada. */
  const agregar = (elegida = talla) => {
    if (tallas.length && !elegida) return setFaltaTalla(true);
    onAgregar({ id: producto.id, talla: elegida, color, cantidad: 1 });
    setFaltaTalla(false);
    setAgregado(true);
  };

  const preguntar = (principal: boolean) => (
    <a
      className={`t-boton ${principal ? "t-boton-marca" : "t-boton-linea"}`}
      href={enlaceWhatsApp(tienda.whatsapp, consulta)}
      target="_blank"
      rel="noopener"
    >
      <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
      {hay ? "Preguntar" : "Avísenme cuando vuelva"}
    </a>
  );

  return (
    <div className="t-ficha" ref={raiz}>
      <Galeria producto={producto} onAmpliar={onAmpliar} />

      <div className="t-ficha-info">
        <div className="t-ficha-cuerpo">
          <div className="t-ficha-titulo">
            <div>
              <h2>{producto.nombre}</h2>
              <p className="t-precio t-precio-grande">
                {pesos(producto.precio)}
                {rebaja > 0 && (
                  <>
                    <s>{pesos(producto.precioAntes!)}</s>
                    <em>−{rebaja} %</em>
                  </>
                )}
              </p>
            </div>
            <Corazon producto={producto} guardado={guardado} onCambiar={onGuardar} />
          </div>

          {producto.colores?.length === 1 && (
            <p className="t-un-color">
              <i style={{ background: producto.colores[0]!.hex }} /> {color}
            </p>
          )}
          {(producto.colores?.length ?? 0) > 1 && (
            <fieldset>
              <legend>
                Color: <b>{color}</b>
              </legend>
              <div className="t-opciones">
                {producto.colores!.map((c) => (
                  <label key={c.nombre} className="t-color" title={c.nombre}>
                    <input
                      type="radio"
                      name="color"
                      checked={color === c.nombre}
                      onChange={() => {
                        setColor(c.nombre);
                        setAgregado(false);
                      }}
                    />
                    <span style={{ background: c.hex }} />
                    <span className="sr-only">{c.nombre}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {tallas.length > 0 && (
            <fieldset className={faltaTalla ? "t-falta" : undefined}>
              <legend>{talla ? <>Talla: <b>{talla}</b></> : "Elige tu talla"}</legend>
              <div className="t-opciones">
                {tallas.map((t) => (
                  <label key={t} className="t-talla">
                    <input
                      type="radio"
                      name="talla"
                      checked={talla === t}
                      disabled={!tallaDisponible(producto, t)}
                      onChange={() => {
                        setTalla(t);
                        setFaltaTalla(false);
                        setAgregado(false);
                      }}
                    />
                    <span>{t}</span>
                    {!tallaDisponible(producto, t) && <span className="sr-only">(agotada)</span>}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {producto.descripcion && <p className="t-descripcion">{producto.descripcion}</p>}

          {(producto.material || producto.calce || producto.modelo) && (
            <dl className="t-datos">
              {[
                ["Material", producto.material],
                ["Cómo queda", producto.calce],
                ["En la foto", producto.modelo],
              ].map(
                ([nombre, valor]) =>
                  valor && (
                    <div key={nombre}>
                      <dt>{nombre}</dt>
                      <dd>{valor}</dd>
                    </div>
                  ),
              )}
            </dl>
          )}

          {/* Las respuestas a lo que se suele preguntar, justo antes de comprar. */}
          <div className="t-acordeones">
            {tallas.length > 0 && tienda.guiaTallas && (
              <Acordeon
                titulo={
                  <>
                    <Icono icono={RulerIcon} tam={17} /> Guía de tallas
                  </>
                }
              >
                <div className="t-tabla">
                  <table>
                    <thead>
                      <tr>
                        {tienda.guiaTallas.columnas.map((c) => (
                          <th key={c}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tienda.guiaTallas.filas.map((fila) => (
                        <tr key={fila[0]} className={fila[0] === talla ? "t-mi-talla" : undefined}>
                          {fila.map((valor, i) => (
                            <td key={i}>{valor}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Acordeon>
            )}
            <Acordeon titulo="Envíos y entrega">
              <p>{tienda.entregas.includes("envio") ? tienda.envios : "Las compras se recogen en la tienda."}</p>
              {tienda.entregas.includes("recoger") && (
                <p>
                  También puedes recoger en {tienda.direccion}, {tienda.ciudad}.
                </p>
              )}
            </Acordeon>
            <Acordeon titulo="Cambios">
              <p>{tienda.cambios}</p>
            </Acordeon>
            <Acordeon titulo="Medios de pago">
              <p>{tienda.pagos.join(" · ")}</p>
            </Acordeon>
          </div>

          <button type="button" className="t-texto-boton" onClick={() => onCompartir(producto.nombre, enlace)}>
            <Icono icono={Share08Icon} tam={17} /> Compartir esta prenda
          </button>

          {otros.length > 0 && (
            <section className="t-similares" aria-label="También te puede gustar">
              <h3>También te puede gustar</h3>
              <ul>
                {otros.map((otro) => (
                  <li key={otro.id}>
                    <button type="button" onClick={() => onOtro(otro.id)}>
                      <Foto producto={otro} tamanos="130px" />
                      <span>{otro.nombre}</span>
                      <b>{pesos(otro.precio)}</b>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="t-pie-ventana">
          {agregado ? (
            <>
              <p className="t-agregado" role="status">
                <Icono icono={Tick02Icon} tam={18} /> Quedó en tu pedido
              </p>
              <div className="t-dos">
                <button type="button" className="t-boton t-boton-linea" onClick={onSeguir}>
                  Seguir viendo
                </button>
                <button type="button" className="t-boton t-boton-marca" onClick={onVerPedido}>
                  Ver pedido · {pesos(totalPedido)}
                </button>
              </div>
            </>
          ) : faltaTalla ? (
            <div className="t-pedir">
              <p role="alert">¿Cuál es tu talla?</p>
              <div role="group" aria-label="Elige tu talla para agregarlo">
                {tallas.map((t) => (
                  <button
                    type="button"
                    key={t}
                    disabled={!tallaDisponible(producto, t)}
                    onClick={() => {
                      setTalla(t);
                      agregar(t);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button type="button" className="t-texto-boton" onClick={() => setFaltaTalla(false)}>
                Ahora no
              </button>
            </div>
          ) : pedidos && hay ? (
            <div className="t-dos">
              <button type="button" className="t-boton t-boton-marca" onClick={() => agregar()}>
                Agregar · {pesos(producto.precio)}
              </button>
              {preguntar(false)}
            </div>
          ) : (
            preguntar(true)
          )}
        </div>
      </div>
    </div>
  );
}
