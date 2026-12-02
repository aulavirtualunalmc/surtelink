import { Cancel01Icon, FavouriteIcon, FilterHorizontalIcon, Search01Icon, Share08Icon, ShoppingBag02Icon } from "@hugeicons/core-free-icons";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ajustes, filtrar, SIN_FILTRO, tallasDe, type Filtro } from "../../tiendas/catalogo";
import {
  agregar,
  ahoraEnColombia,
  cambiarCantidad,
  descuento,
  disponible,
  enlaceWhatsApp,
  estadoHorario,
  limpiar,
  pesos,
  total,
  type DatosPedido,
  type Linea,
} from "../../tiendas/pedido";
import type { ProductoListo, TiendaLista } from "../../tiendas/tipos";
import Bolsa from "./Bolsa";
import Compartir from "./Compartir";
import Ficha from "./Ficha";
import Filtros from "./Filtros";
import Mapa from "./Mapa";
import { conTransicion, volarALaBolsa } from "./movimiento";
import Portada from "./Portada";
import Tarjeta from "./Tarjeta";
import { Dialogo, Foto, Icono } from "./ui";
import { useAlmacenado } from "./useAlmacenado";
import Visor from "./Visor";

const NOMBRE_ORDEN = { menor: "Menor precio", mayor: "Mayor precio" } as const;

export default function Tienda({ tienda }: { tienda: TiendaLista }) {
  const pedidos = tienda.plan !== "perfil";
  const base = `/tienda/${tienda.slug}/`;
  const rutaDe = (id: string) => `${base}${id}/`;
  const clave = (nombre: string) => `surtelink:${nombre}:${tienda.slug}`;
  const datosIniciales: DatosPedido = {
    entrega: tienda.entregas[0]!,
    nombre: "",
    direccion: "",
    pago: "",
    nota: "",
  };

  const [bolsa, setBolsa] = useAlmacenado<Linea[]>(clave("bolsa"), [], (v) => limpiar(v, tienda.productos));
  const [guardados, setGuardados] = useAlmacenado<string[]>(clave("guardados"), [], (v) =>
    Array.isArray(v) ? v.filter((id) => tienda.productos.some((p) => p.id === id)) : [],
  );
  const [tallaRecordada, setTallaRecordada] = useAlmacenado(clave("talla"), "", (v) => (typeof v === "string" ? v : ""));
  const [datos, setDatos] = useAlmacenado<DatosPedido>(clave("datos"), datosIniciales, (v) => {
    const d = (v ?? {}) as Partial<DatosPedido>;
    const texto = (valor: unknown) => (typeof valor === "string" ? valor : "");
    return {
      entrega: tienda.entregas.includes(d.entrega!) ? d.entrega! : datosIniciales.entrega,
      pago: tienda.pagos.includes(d.pago!) ? d.pago! : datosIniciales.pago,
      nombre: texto(d.nombre),
      direccion: texto(d.direccion),
      // La nota es de un pedido concreto; no se recupera.
      nota: "",
    };
  });

  const [filtro, setFiltro] = useState<Filtro>(SIN_FILTRO);
  const [buscando, setBuscando] = useState(false);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [ampliada, setAmpliada] = useState<number | null>(null);
  const [panel, setPanel] = useState<"bolsa" | "compartir" | "filtros" | "mapa" | null>(null);
  const [aviso, setAviso] = useState("");
  const [estado, setEstado] = useState<{ abierto: boolean; texto: string }>();
  /** Prenda cuya foto viaja entre la rejilla y la ficha. */
  const [viajera, setViajera] = useState<string | null>(null);
  /** Tarjeta que está preguntando la talla. */
  const [eligiendo, setEligiendo] = useState<string | null>(null);
  const reloj = useRef<number>(undefined);
  const productos = useRef<HTMLElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const bolsaBoton = useRef<HTMLButtonElement>(null);
  const abiertoAhora = useRef(abierto);
  abiertoAhora.current = abierto;

  const avisar = useCallback((texto: string) => {
    window.clearTimeout(reloj.current);
    setAviso(texto);
    reloj.current = window.setTimeout(() => setAviso(""), 3200);
  }, []);

  /** La prenda que pide la dirección: /tienda/x/prenda/ o el enlace antiguo #p=prenda. */
  const productoDeLaRuta = useCallback(() => {
    const { pathname, hash } = window.location;
    const id = hash.match(/^#p=([a-z0-9-]+)$/)?.[1] ?? (pathname.startsWith(base) ? pathname.slice(base.length).replace(/\/$/, "") : "");
    return tienda.productos.some((p) => p.id === id) ? id : null;
  }, [base, tienda.productos]);

  /** Muestra una prenda (o ninguna), haciendo viajar su foto si su tarjeta está a la vista. */
  const mostrar = useCallback((id: string | null, animar = true) => {
    const anterior = abiertoAhora.current;
    const poner = () => {
      // Al abrir una prenda se cierran las demás ventanas; al cerrarla, "Ver pedido" se queda.
      if (id) setPanel(null);
      setAmpliada(null);
      setEligiendo(null);
      setAbierto(id);
    };
    if (!animar) return poner();
    const clave = id ?? anterior;
    const tarjeta = document.querySelector(`.t-tarjeta[data-producto="${clave}"]`)?.getBoundingClientRect();
    const aLaVista = tarjeta && tarjeta.bottom > 80 && tarjeta.top < window.innerHeight - 80;
    // Primero se nombra la foto y después se hace el cambio.
    flushSync(() => setViajera(aLaVista && !(id && anterior) ? clave : null));
    conTransicion("ficha", poner);
  }, []);

  useEffect(() => {
    const horario = () => {
      const ahora = ahoraEnColombia();
      setEstado(estadoHorario(tienda.horario, ahora.dia, ahora.minutos));
    };
    horario();
    const cada = window.setInterval(horario, 60_000);

    // Se entró directamente al enlace de una prenda.
    setAbierto(productoDeLaRuta());
    const seguirEnlace = (event: PopStateEvent | HashChangeEvent) => {
      const id = productoDeLaRuta();
      // Si el navegador ya animó el gesto de volver, no se anima dos veces.
      if (id !== abiertoAhora.current) mostrar(id, !(event as PopStateEvent).hasUAVisualTransition);
    };
    window.addEventListener("popstate", seguirEnlace);
    window.addEventListener("hashchange", seguirEnlace);
    return () => {
      window.clearInterval(cada);
      window.removeEventListener("popstate", seguirEnlace);
      window.removeEventListener("hashchange", seguirEnlace);
    };
  }, [tienda, mostrar, productoDeLaRuta]);

  const abrir = (id: string) => {
    window.history.pushState({ producto: id }, "", rutaDe(id));
    mostrar(id);
  };

  /** Pasa a otra prenda sin sumar un paso al botón "atrás". */
  const cambiarDeProducto = (id: string) => {
    window.history.replaceState(window.history.state, "", rutaDe(id));
    mostrar(id);
  };

  const cerrarFicha = () => {
    // Si se abrió desde la página, "atrás" deja el historial como estaba.
    if (window.history.state?.producto) window.history.back();
    else {
      window.history.replaceState(null, "", base);
      mostrar(null);
    }
  };

  const copiar = async (texto: string, hecho = "Enlace copiado") => {
    try {
      await navigator.clipboard.writeText(texto);
      avisar(hecho);
    } catch {
      avisar("No se pudo copiar. Mantén presionado el texto para copiarlo.");
    }
  };

  const compartir = (titulo: string, url: string) => {
    if ("share" in navigator) navigator.share({ title: titulo, url }).catch(() => {});
    else void copiar(url);
  };

  const alternarGuardado = (id: string) => {
    const estaba = guardados.includes(id);
    setGuardados(estaba ? guardados.filter((g) => g !== id) : [...guardados, id]);
    if (!estaba) avisar("Guardada. La encuentras en «Guardados».");
  };

  const irAProductos = () => {
    const el = productos.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  };

  /** Las tarjetas se deslizan a su nuevo sitio. */
  const filtrarPor = (cambio: Partial<Filtro>) => {
    conTransicion("rejilla", () => {
      setEligiendo(null);
      setFiltro((actual) => ({ ...actual, ...cambio }));
    });
    irAProductos();
  };

  const agregarRapido = (p: ProductoListo, talla: string | undefined, foto: HTMLImageElement | null) => {
    volarALaBolsa(foto, bolsaBoton.current);
    setBolsa((actual) => agregar(actual, { id: p.id, talla, color: p.colores?.[0]?.nombre, cantidad: 1 }));
    if (talla) setTallaRecordada(talla);
    const color = (p.colores?.length ?? 0) > 1 ? ` en ${p.colores![0]!.nombre}` : "";
    avisar(`${p.nombre}${talla ? `, talla ${talla}` : ""}${color}: en tu pedido.`);
  };

  const buscar = () => {
    setBuscando(true);
    setFiltro((actual) => ({ ...actual, categoria: "todo" }));
    productos.current?.scrollIntoView();
  };

  const dejarDeBuscar = () => {
    setBuscando(false);
    setFiltro((actual) => ({ ...actual, texto: "" }));
  };

  const tallas = useMemo(() => tallasDe(tienda.productos), [tienda.productos]);
  const categorias = [
    { id: "todo", nombre: "Todo" },
    ...tienda.categorias.filter((c) => tienda.productos.some((p) => p.categoria === c.id)),
    ...(tienda.productos.some((p) => descuento(p) > 0) ? [{ id: "ofertas", nombre: "Ofertas" }] : []),
    // Se queda a la vista mientras se está mirando, aunque se quede sin prendas.
    ...(guardados.length || filtro.categoria === "guardados" ? [{ id: "guardados", nombre: `Guardados (${guardados.length})` }] : []),
  ];
  const visibles = filtrar(tienda.productos, tienda.categorias, filtro, guardados);
  const cuantos = ajustes(filtro);

  const unidades = bolsa.reduce((suma, l) => suma + l.cantidad, 0);
  const totalPedido = total(bolsa, tienda.productos);
  const producto = tienda.productos.find((p) => p.id === abierto);

  // La píldora oscura se desliza hasta la categoría elegida.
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
    };
    medir();
    // La letra cambia los anchos cuando termina de cargar.
    void document.fonts.ready.then(medir);
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [filtro.categoria, categorias.length, guardados.length, cuantos]);

  return (
    <>
      <div className="t-barra">
        {buscando ? (
          <form
            role="search"
            className="t-buscar"
            onSubmit={(event) => {
              event.preventDefault();
              // Esconde el teclado para ver los resultados.
              (document.activeElement as HTMLElement | null)?.blur();
            }}
          >
            <div className="t-campo-buscar">
              <Icono icono={Search01Icon} tam={18} />
              <input
                type="search"
                enterKeyHint="search"
                aria-label="Buscar en la tienda"
                placeholder="Buscar: vestido, negro, chaqueta…"
                autoFocus
                value={filtro.texto}
                onChange={(event) => {
                  setFiltro((actual) => ({ ...actual, texto: event.target.value }));
                  irAProductos();
                }}
                onKeyDown={(event) => event.key === "Escape" && dejarDeBuscar()}
              />
              {filtro.texto && (
                <button
                  type="button"
                  className="t-borrar"
                  aria-label="Borrar texto"
                  onClick={(event) => {
                    setFiltro((actual) => ({ ...actual, texto: "" }));
                    event.currentTarget.parentElement?.querySelector("input")?.focus();
                  }}
                >
                  <Icono icono={Cancel01Icon} tam={12} />
                </button>
              )}
            </div>
            <button type="button" className="t-cancelar" onClick={dejarDeBuscar} aria-label="Cerrar búsqueda">
              Cancelar
            </button>
          </form>
        ) : (
          <>
            <a href="#inicio" className="t-nombre">
              {tienda.nombre}
            </a>
            <div>
              <button type="button" className="t-icono" onClick={buscar} aria-label="Buscar">
                <Icono icono={Search01Icon} tam={22} />
              </button>
              <button type="button" className="t-icono" onClick={() => setPanel("compartir")} aria-label="Compartir esta página">
                <Icono icono={Share08Icon} tam={22} />
              </button>
              {pedidos && (
                <button
                  type="button"
                  ref={bolsaBoton}
                  className="t-icono"
                  onClick={() => setPanel("bolsa")}
                  aria-label={`Ver pedido: ${unidades} productos`}
                >
                  <Icono icono={ShoppingBag02Icon} tam={22} />
                  {/* La clave reinicia el pequeño salto al cambiar la cantidad. */}
                  {unidades > 0 && <span key={unidades}>{unidades}</span>}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <Portada
        tienda={tienda}
        verTexto={tienda.productos.length === 1 ? "Ver la prenda" : `Ver las ${tienda.productos.length} prendas`}
        estado={estado}
        onAviso={avisar}
        onVer={() => productos.current?.scrollIntoView()}
        onMapa={() => setPanel("mapa")}
      />

      <main id="productos" ref={productos}>
        <nav className="t-filtros" aria-label="Categorías y filtros">
          <div ref={chips}>
            <span className="t-pildora" aria-hidden="true" />
            <button type="button" className="t-abrir-filtros" onClick={() => setPanel("filtros")} aria-label={`Filtrar y ordenar (${cuantos})`}>
              <Icono icono={FilterHorizontalIcon} tam={18} />
              Talla y orden
              {cuantos > 0 && <span>{cuantos}</span>}
            </button>
            {categorias.length > 1 &&
              categorias.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  aria-pressed={filtro.categoria === c.id}
                  onClick={(event) => {
                    event.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                    filtrarPor({ categoria: c.id });
                  }}
                >
                  {c.id === "guardados" && <Icono icono={FavouriteIcon} tam={15} />}
                  {c.nombre}
                </button>
              ))}
          </div>
        </nav>

        <h2 className="sr-only">Productos</h2>
        {(cuantos > 0 || filtro.texto) && (
          <div className="t-resultados">
            <p role="status">{visibles.length === 1 ? "1 producto" : visibles.length ? `${visibles.length} productos` : ""}</p>
            {filtro.tallas.map((talla) => (
              <button type="button" key={talla} onClick={() => filtrarPor({ tallas: filtro.tallas.filter((t) => t !== talla) })}>
                Talla {talla} <Icono icono={Cancel01Icon} tam={13} />
                <span className="sr-only">Quitar</span>
              </button>
            ))}
            {filtro.orden !== "destacados" && (
              <button type="button" onClick={() => filtrarPor({ orden: "destacados" })}>
                {NOMBRE_ORDEN[filtro.orden]} <Icono icono={Cancel01Icon} tam={13} />
                <span className="sr-only">Quitar</span>
              </button>
            )}
            {filtro.soloDisponibles && (
              <button type="button" onClick={() => filtrarPor({ soloDisponibles: false })}>
                Sin agotados <Icono icono={Cancel01Icon} tam={13} />
                <span className="sr-only">Quitar</span>
              </button>
            )}
          </div>
        )}

        {visibles.length > 0 ? (
          <ul className="t-rejilla">
            {visibles.map((p, i) => (
              <Tarjeta
                key={p.id}
                producto={p}
                enlace={rutaDe(p.id)}
                prisa={i < 4}
                guardado={guardados.includes(p.id)}
                nombreFoto={!abierto && viajera === p.id ? "prenda" : undefined}
                eligiendo={eligiendo === p.id}
                onAbrir={abrir}
                onGuardar={alternarGuardado}
                onElegir={setEligiendo}
                onRapido={pedidos ? agregarRapido : undefined}
              />
            ))}
          </ul>
        ) : (
          // Una búsqueda sin resultado también puede ser una venta.
          <div className="t-sin-resultados">
            <h3>
              {filtro.categoria === "guardados" && !guardados.length
                ? "Aún no has guardado prendas"
                : filtro.texto
                  ? `No encontramos «${filtro.texto.trim()}»`
                  : "No hay prendas con esos filtros"}
            </h3>
            <p>
              {filtro.categoria === "guardados" && !guardados.length
                ? "Toca el corazón de las que te gusten para verlas juntas."
                : "Prueba con otra palabra o talla, o pregunta a la tienda."}
            </p>
            <button
              type="button"
              className="t-boton t-boton-linea"
              onClick={() => {
                setBuscando(false);
                conTransicion("rejilla", () => setFiltro(SIN_FILTRO));
              }}
            >
              Ver todo
            </button>
            {filtro.texto.trim() && (
              <a
                className="t-boton t-boton-marca"
                href={enlaceWhatsApp(tienda.whatsapp, `Hola, ${tienda.nombre}. ¿Tienen ${filtro.texto.trim()}?`)}
                target="_blank"
                rel="noopener"
              >
                <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
                Preguntar por WhatsApp
              </a>
            )}
            <h4>Mientras tanto, mira estas</h4>
            <ul>
              {tienda.productos
                .filter(disponible)
                .slice(0, 4)
                .map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => abrir(p.id)}>
                      <Foto producto={p} tamanos="170px" />
                      <span>{p.nombre}</span>
                      <b>{pesos(p.precio)}</b>
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </main>

      {pedidos && unidades > 0 && (
        <div className="t-flotante">
          <button type="button" className="t-boton t-boton-marca" onClick={() => setPanel("bolsa")} key={unidades}>
            <span className="t-miniaturas" aria-hidden="true">
              {bolsa.slice(-3).map((l) => (
                <Foto key={`${l.id}-${l.talla}-${l.color}`} producto={tienda.productos.find((p) => p.id === l.id)!} tamanos="34px" />
              ))}
            </span>
            <span>Ver pedido ({unidades})</span>
            <b>{pesos(totalPedido)}</b>
          </button>
        </div>
      )}

      <Dialogo abierto={Boolean(producto)} onCerrar={cerrarFicha} titulo={producto?.nombre ?? "Producto"} clase="t-dialogo-ficha">
        {producto && (
          <Ficha
            key={producto.id}
            tienda={tienda}
            producto={producto}
            tallaRecordada={tallaRecordada}
            guardado={guardados.includes(producto.id)}
            totalPedido={totalPedido}
            onGuardar={() => alternarGuardado(producto.id)}
            onCompartir={compartir}
            onAmpliar={setAmpliada}
            onOtro={cambiarDeProducto}
            onSeguir={cerrarFicha}
            onVerPedido={() => {
              cerrarFicha();
              setPanel("bolsa");
            }}
            onAgregar={(linea) => {
              setBolsa((actual) => agregar(actual, linea));
              if (linea.talla) setTallaRecordada(linea.talla);
            }}
          />
        )}
        {/* Dentro de la ventana para que se vea por encima de ella. */}
        <p className="t-aviso" role="status">
          {producto ? aviso : ""}
        </p>
      </Dialogo>

      <Dialogo abierto={Boolean(producto) && ampliada !== null} onCerrar={() => setAmpliada(null)} titulo="Foto ampliada" clase="t-dialogo-visor">
        {producto && ampliada !== null && <Visor producto={producto} inicial={ampliada} />}
      </Dialogo>

      <Dialogo abierto={panel === "filtros"} onCerrar={() => setPanel(null)} titulo="Filtrar y ordenar" clase="t-dialogo-hoja">
        <Filtros
          filtro={filtro}
          tallas={tallas}
          resultados={visibles.length}
          onCambiar={setFiltro}
          onListo={() => {
            setPanel(null);
            irAProductos();
          }}
        />
      </Dialogo>

      <Dialogo abierto={panel === "bolsa"} onCerrar={() => setPanel(null)} titulo="Tu pedido" clase="t-dialogo-lado">
        <Bolsa
          tienda={tienda}
          bolsa={bolsa}
          datos={datos}
          onDatos={setDatos}
          onCantidad={(linea, cantidad) => setBolsa((actual) => cambiarCantidad(actual, linea, cantidad))}
          onReponer={(linea) => setBolsa((actual) => agregar(actual, linea))}
          onAbrir={abrir}
          onSeguir={() => setPanel(null)}
          onVaciar={() => {
            setBolsa([]);
            setPanel(null);
          }}
        />
      </Dialogo>

      <Dialogo abierto={panel === "mapa"} onCerrar={() => setPanel(null)} titulo="Dónde estamos" clase="t-dialogo-hoja t-dialogo-mapa">
        <Mapa tienda={tienda} estado={estado} onCopiar={(texto) => void copiar(texto, "Dirección copiada")} />
        <p className="t-aviso" role="status">
          {panel === "mapa" ? aviso : ""}
        </p>
      </Dialogo>

      <Dialogo abierto={panel === "compartir"} onCerrar={() => setPanel(null)} titulo="Compartir" clase="t-dialogo-centro">
        <Compartir nombre={tienda.nombre} ruta={base} onCopiar={copiar} />
        <p className="t-aviso" role="status">
          {panel === "compartir" ? aviso : ""}
        </p>
      </Dialogo>

      <p className="t-aviso" role="status">
        {!producto && panel !== "compartir" && panel !== "mapa" ? aviso : ""}
      </p>
    </>
  );
}
