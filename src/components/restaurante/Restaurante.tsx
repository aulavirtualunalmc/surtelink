import {
  Add01Icon,
  Calendar03Icon,
  Cancel01Icon,
  Delete02Icon,
  MinusSignIcon,
  RepeatIcon,
  Search01Icon,
  Share08Icon,
  ShoppingBag02Icon,
} from "@hugeicons/core-free-icons";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import {
  agregar,
  enSuHorario,
  esSencillo,
  estaAbierto,
  hayPlato,
  limpiar,
  quitarUno,
  subtotal,
  textoHorario,
  unidadesDe,
  type Datos,
  type Linea,
} from "../../restaurantes/pedido";
import type { PlatoListo, RestauranteListo, Servicio } from "../../restaurantes/tipos";
import { ahoraEnColombia, enlaceWhatsApp, estadoHorario, horaCorta, pesos } from "../../tiendas/pedido";
import Compartir from "../tienda/Compartir";
import Mapa from "../tienda/Mapa";
import { conTransicion, volarALaBolsa } from "../tienda/movimiento";
import Portada from "../tienda/Portada";
import { Dialogo, Foto, Icono } from "../tienda/ui";
import { useAlmacenado } from "../tienda/useAlmacenado";
import { Cifra, Minimo, vibrar } from "./comunes";
import Etiquetas from "./Etiquetas";
import FichaPlato from "./FichaPlato";
import Mesa from "./Mesa";
import PanelPedido, { NOMBRE_SERVICIO } from "./PanelPedido";
import Reserva from "./Reserva";

const llano = (texto: string) => texto.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

const platoDelEnlace = () => window.location.hash.match(/^#p=([a-z0-9-]+)$/)?.[1] ?? null;

function Fila({
  plato,
  prisa,
  nombreFoto,
  nota,
  cantidad,
  onAbrir,
  onMas,
  onMenos,
}: {
  plato: PlatoListo;
  prisa: boolean;
  nombreFoto?: string;
  /** Aviso corto: agotado o fuera de horario. */
  nota?: string;
  /** Cuántos hay en el pedido. */
  cantidad: number;
  onAbrir: () => void;
  onMas?: (foto: HTMLImageElement | null) => void;
  onMenos: () => void;
}) {
  const fila = useRef<HTMLLIElement>(null);
  const conFoto = plato.imagenes.length > 0;
  return (
    <li
      ref={fila}
      className={["r-plato", plato.agotado && "r-agotado", !conFoto && "r-sin-foto", cantidad > 0 && "r-en-pedido"].filter(Boolean).join(" ")}
      data-plato={plato.id}
    >
      <button type="button" className="r-plato-abrir" onClick={onAbrir}>
        <span className="r-plato-texto">
          <b>{plato.nombre}</b>
          {plato.descripcion && <span className="r-plato-descripcion">{plato.descripcion}</span>}
          <span className="r-plato-pie">
            <span className="t-precio">{pesos(plato.precio)}</span>
            <Etiquetas etiquetas={plato.etiquetas} />
          </span>
          {nota && <span className="r-nota">{nota}</span>}
        </span>
        {conFoto && (
          <span className="r-plato-foto">
            <Foto producto={plato} tamanos="120px" prisa={prisa} nombre={nombreFoto} />
          </span>
        )}
      </button>
      {onMas && (
        // Sin opciones, el «+» se abre en un contador; con opciones, muestra cuántos van.
        <div className={cantidad > 0 && esSencillo(plato) ? "r-paso r-abierto" : "r-paso"}>
          {cantidad > 0 && esSencillo(plato) && (
            <>
              <button type="button" aria-label={cantidad === 1 ? `Quitar ${plato.nombre}` : `Quitar uno de ${plato.nombre}`} onClick={onMenos}>
                <Icono icono={cantidad === 1 ? Delete02Icon : MinusSignIcon} tam={17} />
              </button>
              <output key={cantidad} aria-label={`${plato.nombre} en el pedido`}>
                {cantidad}
              </output>
            </>
          )}
          <button type="button" className="r-mas" aria-label={`Agregar ${plato.nombre}`} onClick={() => onMas(fila.current?.querySelector("img") ?? null)}>
            <Icono icono={Add01Icon} tam={19} />
          </button>
          {cantidad > 0 && !esSencillo(plato) && (
            <span className="r-cuantos" key={cantidad}>
              {cantidad}
              <span className="sr-only"> en el pedido</span>
            </span>
          )}
        </div>
      )}
    </li>
  );
}

export default function Restaurante({ restaurante }: { restaurante: RestauranteListo }) {
  const pedidos = restaurante.plan !== "perfil";
  const base = `/restaurante/${restaurante.slug}/`;
  const clave = (nombre: string) => `surtelink:${nombre}:${restaurante.slug}`;
  const datosIniciales: Datos = {
    // Quien entra desde un enlace suele estar fuera del local.
    servicio: restaurante.servicios.includes("domicilio") ? "domicilio" : restaurante.servicios[0]!,
    mesa: "",
    nombre: "",
    zona: "",
    direccion: "",
    pago: "",
    paga: "",
    propina: "",
    otraPropina: "",
    nota: "",
  };

  const [pedido, setPedido] = useAlmacenado<Linea[]>(clave("pedido"), [], (v) => limpiar(v, restaurante.platos));
  const [datos, setDatos] = useAlmacenado<Datos>(clave("datos"), datosIniciales, (v) => {
    const d = (v ?? {}) as Partial<Datos>;
    const texto = (valor: unknown) => (typeof valor === "string" ? valor : "");
    // Solo se recuerda quién eres y dónde vives; lo de cada pedido se pregunta otra vez.
    return {
      ...datosIniciales,
      servicio: restaurante.servicios.includes(d.servicio!) && d.servicio !== "mesa" ? d.servicio! : datosIniciales.servicio,
      nombre: texto(d.nombre),
      direccion: texto(d.direccion),
      zona: restaurante.domicilio?.zonas.some((z) => z.nombre === d.zona) ? d.zona! : "",
    };
  });

  const [abierto, setAbierto] = useState<string | null>(null);
  const [panel, setPanel] = useState<"pedido" | "reserva" | "mapa" | "compartir" | "atencion" | "cuenta" | null>(null);
  /** Lo último que se envió, para repetirlo de un toque. */
  const [ultimo, setUltimo] = useAlmacenado<Linea[]>(clave("ultimo"), [], (v) => limpiar(v, restaurante.platos));
  const [sinRepetir, setSinRepetir] = useState(false);
  const [mesaDelQr, setMesaDelQr] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [texto, setTexto] = useState("");
  const [seccion, setSeccion] = useState(restaurante.secciones[0]?.id ?? "");
  const [viajera, setViajera] = useState<string | null>(null);
  const [ahora, setAhora] = useState<{ dia: number; minutos: number }>();
  const [aviso, setAviso] = useState("");
  const reloj = useRef<number>(undefined);
  const carta = useRef<HTMLElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const bolsaBoton = useRef<HTMLButtonElement>(null);
  const abiertoAhora = useRef(abierto);
  abiertoAhora.current = abierto;

  const avisar = useCallback((mensaje: string) => {
    window.clearTimeout(reloj.current);
    setAviso(mensaje);
    reloj.current = window.setTimeout(() => setAviso(""), 3200);
  }, []);

  const mostrar = useCallback((id: string | null, animar = true) => {
    const poner = () => {
      if (id) setPanel(null);
      setAbierto(id);
    };
    if (!animar) return poner();
    const clavePlato = id ?? abiertoAhora.current;
    const caja = document.querySelector(`.r-plato[data-plato="${clavePlato}"]`)?.getBoundingClientRect();
    const aLaVista = caja && caja.bottom > 140 && caja.top < window.innerHeight - 60;
    flushSync(() => setViajera(aLaVista ? clavePlato : null));
    conTransicion("ficha", poner);
  }, []);

  useEffect(() => {
    const tic = () => setAhora(ahoraEnColombia());
    tic();
    const cada = window.setInterval(tic, 60_000);

    // El QR de cada mesa trae su número en la dirección.
    const mesa = Number(new URLSearchParams(window.location.search).get("mesa"));
    if (restaurante.servicios.includes("mesa") && Number.isInteger(mesa) && mesa >= 1 && mesa <= (restaurante.mesas ?? 999)) {
      setMesaDelQr(String(mesa));
      setDatos((d) => ({ ...d, servicio: "mesa", mesa: String(mesa) }));
    }

    const existe = (id: string | null) => (restaurante.platos.some((p) => p.id === id) ? id : null);
    setAbierto(existe(platoDelEnlace()));
    const seguirEnlace = (event: PopStateEvent | HashChangeEvent) => {
      const id = existe(platoDelEnlace());
      if (id !== abiertoAhora.current) mostrar(id, !(event as PopStateEvent).hasUAVisualTransition);
    };
    window.addEventListener("popstate", seguirEnlace);
    window.addEventListener("hashchange", seguirEnlace);
    return () => {
      window.clearInterval(cada);
      window.removeEventListener("popstate", seguirEnlace);
      window.removeEventListener("hashchange", seguirEnlace);
    };
  }, [restaurante, mostrar]);

  const abrir = (id: string) => {
    window.history.pushState({ plato: id }, "", `#p=${id}`);
    mostrar(id);
  };

  const cerrarFicha = () => {
    if (window.history.state?.plato) window.history.back();
    else {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      mostrar(null);
    }
  };

  const copiar = async (valor: string, hecho = "Enlace copiado") => {
    try {
      await navigator.clipboard.writeText(valor);
      avisar(hecho);
    } catch {
      avisar("No se pudo copiar. Mantén presionado el texto para copiarlo.");
    }
  };

  const compartir = (titulo: string, url: string) => {
    if ("share" in navigator) navigator.share({ title: titulo, url }).catch(() => {});
    else void copiar(url);
  };

  const buscado = llano(texto.trim());
  const secciones = restaurante.secciones
    .map((s) => ({
      ...s,
      platos: restaurante.platos.filter(
        (p) => p.seccion === s.id && (!buscado || llano(`${p.nombre} ${p.descripcion ?? ""} ${s.nombre}`).includes(buscado)),
      ),
    }))
    .filter((s) => s.platos.length > 0);

  // La categoría marcada sigue a lo que se está leyendo.
  useEffect(() => {
    let cuadro = 0;
    const medir = () => {
      cuadro = 0;
      const todas = [...document.querySelectorAll<HTMLElement>(".r-seccion")];
      if (!todas.length) return;
      const alFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const pasadas = todas.filter((s) => s.getBoundingClientRect().top <= 150);
      const actual = alFinal ? todas.at(-1)! : (pasadas.at(-1) ?? todas[0]!);
      setSeccion(actual.dataset.seccion!);
    };
    const alMover = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", alMover, { passive: true });
    return () => {
      window.removeEventListener("scroll", alMover);
      cancelAnimationFrame(cuadro);
    };
  }, [buscado]);

  useLayoutEffect(() => {
    const fila = chips.current;
    if (!fila) return;
    const medir = () => {
      const activa = fila.querySelector<HTMLElement>('[aria-pressed="true"]');
      fila.classList.toggle("t-con-pildora", Boolean(activa));
      if (!activa) return;
      fila.style.setProperty("--pildora-x", `${activa.offsetLeft}px`);
      fila.style.setProperty("--pildora-y", `${activa.offsetTop}px`);
      fila.style.setProperty("--pildora-ancho", `${activa.offsetWidth}px`);
      // Solo se mueve la fila de categorías, no la página.
      fila.scrollTo({ left: activa.offsetLeft - (fila.clientWidth - activa.offsetWidth) / 2, behavior: "smooth" });
    };
    medir();
    void document.fonts.ready.then(medir);
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [seccion, buscado]);

  const irASeccion = (id: string) => document.getElementById(`s-${id}`)?.scrollIntoView();

  const sumar = (linea: Linea, conAviso = true) => {
    vibrar();
    setPedido((actual) => agregar(actual, linea));
    if (conAviso) avisar(`${restaurante.platos.find((p) => p.id === linea.id)!.nombre}: en tu pedido.`);
  };

  const repetir = () => {
    vibrar();
    setPedido(ultimo);
    setPanel("pedido");
  };

  /** Lo que no necesita elegir nada se agrega sin abrir la ficha. */
  const agregarRapido = (p: PlatoListo, foto: HTMLImageElement | null) => {
    if (p.grupos?.length) return abrir(p.id);
    // La foto vuela la primera vez; después basta con el contador.
    if (!unidadesDe(pedido, p.id)) volarALaBolsa(foto, bolsaBoton.current);
    // El contador de la fila ya confirma: no hace falta un aviso.
    sumar({ id: p.id, elegidas: {}, nota: "", cantidad: 1 }, false);
  };

  const sePuede = (p: PlatoListo) => hayPlato(p) && (!ahora || enSuHorario(p, ahora.dia, ahora.minutos) || restaurante.muestra);
  const notaDe = (p: PlatoListo) => {
    if (!hayPlato(p)) return "Agotado hoy";
    if (p.horario && ahora && !enSuHorario(p, ahora.dia, ahora.minutos)) return `Se pide ${textoHorario(p.horario)}`;
    return undefined;
  };

  const estado = ahora ? estadoHorario(restaurante.horario, ahora.dia, ahora.minutos) : undefined;
  const cerrado = ahora ? !estaAbierto(restaurante.horario, ahora.dia, ahora.minutos) : false;
  const unidades = pedido.reduce((suma, l) => suma + l.cantidad, 0);
  const plato = restaurante.platos.find((p) => p.id === abierto);
  const delDia = restaurante.platos.find((p) => p.id === restaurante.menuDelDia);
  const consumo = subtotal(pedido, restaurante.platos);
  const servicioActual = restaurante.servicios.indexOf(datos.servicio);

  const elegirServicio = (servicio: Servicio) => {
    setDatos((d) => ({ ...d, servicio }));
    if (servicio !== "mesa") setMesaDelQr("");
  };

  return (
    <>
      <div className="t-barra">
        {buscando ? (
          <form
            role="search"
            className="t-buscar"
            onSubmit={(event) => {
              event.preventDefault();
              (document.activeElement as HTMLElement | null)?.blur();
            }}
          >
            <div className="t-campo-buscar">
              <Icono icono={Search01Icon} tam={18} />
              <input
                type="search"
                enterKeyHint="search"
                aria-label="Buscar en la carta"
                placeholder="Buscar: hamburguesa, jugo…"
                autoFocus
                value={texto}
                onChange={(event) => {
                  setTexto(event.target.value);
                  const el = carta.current;
                  if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
                }}
                onKeyDown={(event) => {
                  if (event.key !== "Escape") return;
                  setBuscando(false);
                  setTexto("");
                }}
              />
            </div>
            <button
              type="button"
              className="t-cancelar"
              aria-label="Cerrar búsqueda"
              onClick={() => {
                setBuscando(false);
                setTexto("");
              }}
            >
              Cancelar
            </button>
          </form>
        ) : (
          <>
            <a href="#inicio" className="t-nombre">
              {restaurante.nombre}
            </a>
            <div>
              <button
                type="button"
                className="t-icono"
                aria-label="Buscar"
                onClick={() => {
                  setBuscando(true);
                  carta.current?.scrollIntoView();
                }}
              >
                <Icono icono={Search01Icon} tam={22} />
              </button>
              <button type="button" className="t-icono" onClick={() => setPanel("compartir")} aria-label="Compartir esta página">
                <Icono icono={Share08Icon} tam={22} />
              </button>
              {pedidos && (
                <button type="button" ref={bolsaBoton} className="t-icono" onClick={() => setPanel("pedido")} aria-label={`Ver pedido: ${unidades} productos`}>
                  <Icono icono={ShoppingBag02Icon} tam={22} />
                  {unidades > 0 && <span key={unidades}>{unidades}</span>}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <Portada
        tienda={restaurante}
        verTexto="Ver la carta"
        estado={estado}
        onAviso={avisar}
        onVer={() => carta.current?.scrollIntoView()}
        onMapa={() => setPanel("mapa")}
      />

      {(pedidos || restaurante.reservas) && (
        <section className="r-servicio" aria-label="Cómo quieres pedir">
          {mesaDelQr ? (
            <div className="r-mesa">
              <p>
                Estás en la <b>mesa {mesaDelQr}</b>
              </p>
              <button type="button" onClick={() => elegirServicio(restaurante.servicios.find((s) => s !== "mesa") ?? "mesa")}>
                No estoy ahí
              </button>
              <div>
                <button type="button" onClick={() => setPanel("atencion")}>
                  Llamar al mesero
                </button>
                <button type="button" onClick={() => setPanel("cuenta")}>
                  Pedir la cuenta
                </button>
              </div>
            </div>
          ) : (
            pedidos &&
            restaurante.servicios.length > 1 && (
              <div
                className="r-segmentos"
                role="radiogroup"
                aria-label="Cómo quieres tu pedido"
                style={{ "--n": restaurante.servicios.length, "--i": Math.max(0, servicioActual) } as CSSProperties}
              >
                {restaurante.servicios.map((s) => (
                  <button type="button" role="radio" key={s} aria-checked={datos.servicio === s} onClick={() => elegirServicio(s)}>
                    {NOMBRE_SERVICIO[s]}
                  </button>
                ))}
              </div>
            )
          )}
          {restaurante.reservas && !mesaDelQr && (
            <button type="button" className="t-boton t-boton-linea r-reservar" onClick={() => setPanel("reserva")}>
              <Icono icono={Calendar03Icon} tam={18} /> Reservar mesa
            </button>
          )}
          {pedidos && (
            <p className="r-tiempo" key={datos.servicio}>
              {datos.servicio === "domicilio"
                ? `Domicilio en ${restaurante.domicilio?.tiempo}. Pedido mínimo ${pesos(restaurante.domicilio?.minimo ?? 0)}.`
                : datos.servicio === "recoger"
                  ? `Listo para recoger en ${restaurante.recoger?.tiempo ?? "unos minutos"}.`
                  : "Pide desde tu mesa; lo recibe el equipo en la cocina."}
            </p>
          )}
        </section>
      )}

      {pedidos && unidades === 0 && ultimo.length > 0 && !sinRepetir && (
        <section className="r-repetir" aria-label="Repetir tu último pedido">
          <Icono icono={RepeatIcon} tam={22} />
          <div>
            <h2>¿Lo mismo de la última vez?</h2>
            <p>
              {ultimo.map((l) => `${l.cantidad} × ${restaurante.platos.find((p) => p.id === l.id)?.nombre}`).join(", ")}
            </p>
            <button type="button" className="t-boton t-boton-marca" onClick={repetir}>
              Repetir · {pesos(subtotal(ultimo, restaurante.platos))}
            </button>
          </div>
          <button type="button" className="r-cerrar-repetir" aria-label="Ahora no" onClick={() => setSinRepetir(true)}>
            <Icono icono={Cancel01Icon} tam={16} />
          </button>
        </section>
      )}

      {delDia && !buscado && (
        <section className="r-dia" aria-label="Menú del día">
          <div>
            <p className="r-dia-rotulo">Menú del día</p>
            <h2>{delDia.nombre}</h2>
            <p>{delDia.descripcion}</p>
            <p className="r-dia-hora">
              {!hayPlato(delDia)
                ? "Se acabó por hoy."
                : delDia.horario && ahora && enSuHorario(delDia, ahora.dia, ahora.minutos)
                  ? `Hoy hasta las ${horaCorta(delDia.horario.cierra)}`
                  : delDia.horario
                    ? `Se pide ${textoHorario(delDia.horario)}`
                    : "Disponible todo el día"}
            </p>
            <button type="button" className="t-boton t-boton-marca" onClick={() => abrir(delDia.id)}>
              {pedidos && sePuede(delDia) ? "Armar mi almuerzo" : "Ver el menú"} · {pesos(delDia.precio)}
            </button>
          </div>
          {delDia.imagenes.length > 0 && <Foto producto={delDia} tamanos="(min-width: 800px) 420px, 100vw" />}
        </section>
      )}

      <main id="carta" ref={carta}>
        {secciones.length > 1 && (
          <nav className="t-filtros" aria-label="Secciones de la carta">
            <div ref={chips}>
              <span className="t-pildora" aria-hidden="true" />
              {secciones.map((s) => (
                <button type="button" key={s.id} aria-pressed={seccion === s.id} onClick={() => irASeccion(s.id)}>
                  {s.nombre}
                </button>
              ))}
            </div>
          </nav>
        )}

        {secciones.map((s, i) => (
          <section className="r-seccion" key={s.id} id={`s-${s.id}`} data-seccion={s.id}>
            <h2>{s.nombre}</h2>
            {s.nota && <p>{s.nota}</p>}
            <ul className="r-platos">
              {s.platos.map((p, j) => (
                <Fila
                  key={p.id}
                  plato={p}
                  prisa={i === 0 && j < 4}
                  nombreFoto={!abierto && viajera === p.id ? "prenda" : undefined}
                  nota={notaDe(p)}
                  cantidad={unidadesDe(pedido, p.id)}
                  onAbrir={() => abrir(p.id)}
                  onMas={pedidos && sePuede(p) ? (foto) => agregarRapido(p, foto) : undefined}
                  onMenos={() => setPedido((actual) => quitarUno(actual, p.id))}
                />
              ))}
            </ul>
          </section>
        ))}

        {secciones.length === 0 && (
          <div className="t-sin-resultados">
            <h3>No encontramos «{texto.trim()}»</h3>
            <p>Pregunta por WhatsApp: quizá lo tengan.</p>
            <a
              className="t-boton t-boton-marca"
              href={enlaceWhatsApp(restaurante.whatsapp, `Hola, ${restaurante.nombre}. ¿Tienen ${texto.trim()}?`)}
              target="_blank"
              rel="noopener"
            >
              <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
              Preguntar por WhatsApp
            </a>
          </div>
        )}
      </main>

      {pedidos && unidades > 0 && (
        <div className="t-flotante">
          {datos.servicio === "domicilio" && consumo < (restaurante.domicilio?.minimo ?? 0) && (
            <Minimo consumo={consumo} minimo={restaurante.domicilio!.minimo} />
          )}
          <button type="button" className="t-boton t-boton-marca" onClick={() => setPanel("pedido")}>
            <span className="r-contador" key={unidades}>
              {unidades}
            </span>
            <span>Ver pedido</span>
            <b>
              <Cifra valor={consumo} />
            </b>
          </button>
        </div>
      )}

      <Dialogo abierto={Boolean(plato)} onCerrar={cerrarFicha} titulo={plato?.nombre ?? "Plato"} clase="t-dialogo-hoja r-dialogo-plato">
        {plato && (
          <FichaPlato
            key={plato.id}
            restaurante={restaurante}
            plato={plato}
            ahora={ahora}
            onCompartir={compartir}
            onAgregar={(linea) => {
              sumar(linea);
              cerrarFicha();
            }}
          />
        )}
        <p className="t-aviso" role="status">
          {plato ? aviso : ""}
        </p>
      </Dialogo>

      <Dialogo abierto={panel === "pedido"} onCerrar={() => setPanel(null)} titulo="Tu pedido" clase="t-dialogo-lado">
        <PanelPedido
          restaurante={restaurante}
          pedido={pedido}
          datos={datos}
          cerrado={cerrado}
          onPedido={setPedido}
          onDatos={(nuevos) => {
            setDatos(nuevos);
            if (nuevos.servicio !== "mesa") setMesaDelQr("");
          }}
          onSeguir={() => setPanel(null)}
          onEnviado={setUltimo}
        />
      </Dialogo>

      <Dialogo
        abierto={panel === "atencion" || panel === "cuenta"}
        onCerrar={() => setPanel(null)}
        titulo={panel === "cuenta" ? "Pedir la cuenta" : "Llamar al mesero"}
        clase="t-dialogo-hoja"
      >
        {(panel === "atencion" || panel === "cuenta") && <Mesa key={panel} restaurante={restaurante} mesa={mesaDelQr} pide={panel} />}
      </Dialogo>

      <Dialogo abierto={panel === "reserva"} onCerrar={() => setPanel(null)} titulo="Reservar mesa" clase="t-dialogo-lado">
        <Reserva restaurante={restaurante} />
      </Dialogo>

      <Dialogo abierto={panel === "mapa"} onCerrar={() => setPanel(null)} titulo="Dónde estamos" clase="t-dialogo-hoja t-dialogo-mapa">
        <Mapa tienda={restaurante} estado={estado} onCopiar={(valor) => void copiar(valor, "Dirección copiada")} />
        <p className="t-aviso" role="status">
          {panel === "mapa" ? aviso : ""}
        </p>
      </Dialogo>

      <Dialogo abierto={panel === "compartir"} onCerrar={() => setPanel(null)} titulo="Compartir" clase="t-dialogo-centro">
        <Compartir nombre={restaurante.nombre} ruta={base} onCopiar={(valor) => void copiar(valor)} />
        <p className="t-aviso" role="status">
          {panel === "compartir" ? aviso : ""}
        </p>
      </Dialogo>

      <p className="t-aviso" role="status">
        {!plato && panel !== "compartir" && panel !== "mapa" ? aviso : ""}
      </p>
    </>
  );
}
