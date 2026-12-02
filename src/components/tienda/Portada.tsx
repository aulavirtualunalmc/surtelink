import { ArrowDown01Icon, Globe02Icon, Location01Icon } from "@hugeicons/core-free-icons";
import type { Enlace, TiendaLista } from "../../tiendas/tipos";
import { Icono } from "./ui";

const QUE_HARIA: Record<Enlace["tipo"], string> = {
  instagram: "abre tu Instagram",
  tiktok: "abre tu TikTok",
  facebook: "abre tu página de Facebook",
  "google-maps": "abre tu ubicación",
  whatsapp: "abre un chat contigo",
  web: "abre tu enlace",
};

export default function Portada({
  tienda,
  verTexto,
  estado,
  onAviso,
  onVer,
  onMapa,
}: {
  tienda: Pick<TiendaLista, "portada" | "logo" | "iniciales" | "nombre" | "frase" | "direccion" | "ciudad" | "enlaces" | "whatsapp">;
  /** Texto del botón que baja al catálogo o a la carta. */
  verTexto: string;
  estado?: { abierto: boolean; texto: string };
  onAviso: (texto: string) => void;
  onVer: () => void;
  onMapa: () => void;
}) {
  return (
    <header className="t-portada" id="inicio">
      {tienda.portada ? (
        <img src={tienda.portada.src} srcSet={tienda.portada.srcSet} sizes="(min-width: 800px) 64vw, 100vw" alt="" fetchPriority="high" />
      ) : (
        <div className="t-banda" aria-hidden="true" />
      )}
      <div className="t-perfil">
        <span className="t-monograma" aria-hidden="true">
          {tienda.logo ? <img src={tienda.logo.src} srcSet={tienda.logo.srcSet} sizes="76px" alt="" /> : tienda.iniciales}
        </span>
        <h1>{tienda.nombre}</h1>
        <p className="t-frase">{tienda.frase}</p>
        <p className="t-meta">
          <span className={estado?.abierto ? "t-estado t-estado-abierto" : "t-estado"}>{estado?.texto ?? "Horario abajo"}</span>
          <button type="button" className="t-direccion" onClick={onMapa} title="Ver en el mapa">
            <Icono icono={Location01Icon} tam={15} />
            {tienda.direccion} · {tienda.ciudad}
          </button>
        </p>
        {/* En el celular el botón no hace falta: las prendas ya asoman debajo. */}
        <div className="t-portada-acciones">
          <button type="button" className="t-boton t-boton-marca t-ver" onClick={onVer}>
            {verTexto}
            <Icono icono={ArrowDown01Icon} tam={18} />
          </button>
          <ul className="t-enlaces">
            {tienda.enlaces.map((enlace) => {
              const contenido = (
                <>
                  {enlace.tipo === "web" ? <Icono icono={Globe02Icon} /> : <img src={`/logos/${enlace.tipo === "tiktok" ? "tiktok-oscuro" : enlace.tipo}.svg`} alt="" width="22" height="22" />}
                  <span>{enlace.texto}</span>
                </>
              );
              const chat = enlace.tipo === "whatsapp" && tienda.whatsapp;
              const url = enlace.url || (chat ? `https://wa.me/${tienda.whatsapp}` : "");
              return (
                <li key={enlace.texto} title={enlace.texto}>
                  {enlace.tipo === "google-maps" ? (
                    // La ubicación se muestra aquí mismo, con el mapa.
                    <button type="button" onClick={onMapa}>
                      {contenido}
                    </button>
                  ) : url ? (
                    <a href={url} target="_blank" rel="noopener">
                      {contenido}
                    </a>
                  ) : (
                    <button type="button" onClick={() => onAviso(`En tu página, este botón ${QUE_HARIA[enlace.tipo]}.`)}>
                      {contenido}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
}
