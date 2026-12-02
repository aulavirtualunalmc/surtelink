import {
  CheckmarkCircle02Icon,
  CursorPointer01Icon,
  LinkSquare02Icon,
  Location01Icon,
  LockIcon,
  Search01Icon,
  ShoppingBag01Icon,
  SquareUnlock02Icon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { LogoLoop } from "../vendor/react-bits/LogoLoop";
import SpotlightCard from "../vendor/react-bits/SpotlightCard";

function Icon({ icon, size = 17 }: { icon: IconSvgElement; size?: number }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.7} aria-hidden="true" />;
}

/** Las animaciones solo corren cuando la tarjeta está a la vista. */
function useLive(): [RefObject<HTMLDivElement | null>, boolean, boolean] {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCalm(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setLive(!!entry?.isIntersecting), { threshold: 0.35 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, live, calm];
}

/** Recorre pasos con una duración propia cada uno y vuelve a empezar. */
function useSteps(durations: number[], live: boolean, calm: boolean) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!live) return;
    const timer = window.setTimeout(() => setStep((value) => (value + 1) % durations.length), durations[step]);
    return () => window.clearTimeout(timer);
  }, [step, live, durations]);
  return [calm ? durations.length - 1 : step, setStep] as const;
}

function Card({ area, title, children, visual, tone }: { area: string; title: string; children: ReactNode; visual: ReactNode; tone?: "blue" }) {
  return (
    <li className={`tile tile-${area}${tone ? ` tile-${tone}` : ""}`}>
      <SpotlightCard
        className="tile-card"
        spotlightColor={tone ? "#ffffff" : "#6f9dff"}
        intensity={tone ? 0.35 : 0.12}
        spotlightSize={340}
        borderGlow={0.7}
        flare={false}
      >
        <div className="tile-visual">{visual}</div>
        <div className="tile-copy">
          <h3>{title}</h3>
          <p>{children}</p>
        </div>
      </SpotlightCard>
    </li>
  );
}

/* ---------- 1. Del chat repetido al pedido ---------- */

const CHAT_TIMES = [900, 1100, 1900, 1500, 1100, 2300, 1100, 3600];

function ChatDemo() {
  const [ref, live, calm] = useLive();
  const [step] = useSteps(CHAT_TIMES, live, calm);
  const typing = step === 1 || step === 6;
  return (
    <div ref={ref} className="window chat" aria-hidden="true">
      <div className="window-bar">
        <span className="who">
          <span className="avatar">
            A<img src="/logos/whatsapp.svg" alt="" width="13" height="13" />
          </span>
          <span>
            <strong>Ana</strong>
            <small>{step >= 3 && step < 4 ? "viendo tu página" : "en línea"}</small>
          </span>
        </span>
        <span className="chip">Luna Moda</span>
      </div>
      <div className="thread">
        <p className="msg in">Hola, ¿me pasas el catálogo?</p>
        {step >= 2 && (
          <div className="msg out linkcard">
            <span>
              <img src="/photos/dress.jpg" alt="" />
              <img src="/photos/bag.jpg" alt="" />
              <img src="/photos/sneaker.jpg" alt="" />
            </span>
            <b>Luna Moda · 6 productos</b>
            <small>
              <Icon icon={LinkSquare02Icon} size={13} /> tunegocio.com/luna
            </small>
          </div>
        )}
        {step >= 3 && <p className="msg system">Ana abrió tu página</p>}
        {step >= 5 && (
          <div className="msg in ordercard">
            <b>Quiero esto:</b>
            <span>
              1 × Vestido Brisa, talla M <em>$38</em>
            </span>
            <span>
              1 × Bolso Carmín <em>$27</em>
            </span>
            <span className="total">
              Total <em>$65</em>
            </span>
          </div>
        )}
        {step >= 7 && <p className="msg out">¡Listo! Te lo aparto ✓</p>}
        {typing && (
          <p className="msg typing out">
            <i />
            <i />
            <i />
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- 2. Canales ---------- */

const channels = [
  ["WhatsApp", "whatsapp"],
  ["Instagram", "instagram"],
  ["TikTok", "tiktok"],
  ["Facebook", "facebook"],
  ["Google Maps", "google-maps"],
] as const;

const pills = (list: readonly (readonly [string, string])[]) =>
  list.map(([name, logo]) => ({
    title: name,
    node: (
      <span className="channel">
        <img src={`/logos/${logo}.svg`} alt="" width="22" height="22" />
        {name}
      </span>
    ),
  }));
const rowA = pills(channels);
const rowB = pills([...channels].reverse());

function ChannelRows() {
  return (
    <div className="rows">
      {[rowA, rowB].map((logos, index) => (
        <LogoLoop
          key={index}
          logos={logos}
          speed={30}
          direction={index ? "right" : "left"}
          gap={12}
          logoHeight={24}
          fadeOut
          fadeOutWidth={0.2}
          hoverSpeed={0}
          draggable={false}
          intro={false}
          ariaLabel="Canales que puedes enlazar"
        />
      ))}
    </div>
  );
}

/* ---------- 3. Sin permisos ni esperas ---------- */

const checklist = ["Catálogo", "Precios", "Fotos", "Ubicación"];
const ACCESS_TIMES = [1300, 700, 600, 600, 600, 3200];

function AccessDemo() {
  const [ref, live, calm] = useLive();
  const [step] = useSteps(ACCESS_TIMES, live, calm);
  const open = step >= 1;
  return (
    <div ref={ref} className="access" aria-hidden="true">
      <div className="blocked" data-gone={open}>
        <span>
          <img src="/logos/google-drive.svg" alt="" width="17" height="16" /> Solicitar acceso
        </span>
        <span>
          <img src="/logos/whatsapp.svg" alt="" width="17" height="17" /> En revisión
        </span>
      </div>
      <div className="window public">
        <div className="window-bar">
          <strong>Tu página</strong>
          <span className="lock" data-open={open}>
            <Icon icon={open ? SquareUnlock02Icon : LockIcon} />
            {open ? "Pública" : "Cerrada"}
          </span>
        </div>
        <ul>
          {checklist.map((item, index) => (
            <li key={item} data-done={step >= index + 2}>
              {item}
              <Icon icon={CheckmarkCircle02Icon} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- 4. Cambias un precio ---------- */

function PriceDemo() {
  const [ref, live] = useLive();
  const [draft, setDraft] = useState(38);
  const [published, setPublished] = useState(42);
  const [auto, setAuto] = useState(true);
  const [flash, setFlash] = useState(0);
  const pending = draft !== published;

  const publish = () => {
    setPublished(draft);
    setFlash((value) => value + 1);
  };

  // Mientras nadie toque nada, la demo se publica sola.
  useEffect(() => {
    if (!live || !auto) return;
    const timer = window.setTimeout(() => {
      if (pending) publish();
      else setDraft((value) => (value <= 34 ? 42 : value - 3));
    }, pending ? 1300 : 2400);
    return () => window.clearTimeout(timer);
  }, [live, auto, draft, published]);

  const change = (step: number) => {
    setAuto(false);
    setDraft((value) => Math.min(99, Math.max(1, value + step)));
  };

  return (
    <div ref={ref} className="price">
      <div className="window editor">
        <p className="editor-title">Nos pides</p>
        <div className="editor-product">
          <img src="/photos/dress.jpg" alt="" width="46" height="46" />
          <strong>Vestido Brisa</strong>
        </div>
        <div className="stepper">
          <button type="button" aria-label="Bajar el precio" onClick={() => change(-1)}>
            −
          </button>
          <output aria-label="Precio nuevo">${draft}</output>
          <button type="button" aria-label="Subir el precio" onClick={() => change(1)}>
            +
          </button>
        </div>
        <button
          type="button"
          className="publish"
          disabled={!pending}
          onClick={() => {
            setAuto(false);
            publish();
          }}
        >
          {pending ? "Enviar cambio" : "Publicado ✓"}
        </button>
      </div>
      <div className="phone">
        <p className="phone-url">tunegocio.com/luna</p>
        <img src="/photos/dress.jpg" alt="Vestido de ejemplo" width="200" height="140" />
        <p className="phone-name">Vestido Brisa</p>
        <p className="phone-price" key={flash} data-flash={flash > 0}>
          ${published}
        </p>
        <p className="phone-note">Tu cliente ve esto</p>
      </div>
    </div>
  );
}

/* ---------- 5. Del enlace al pedido ---------- */

const FLOW_TIMES = [900, 1100, 1300, 1200, 3000, 2400];

function FlowDemo() {
  const [ref, live, calm] = useLive();
  const [step, setStep] = useSteps(FLOW_TIMES, live, calm);
  // Cada nodo: paso en el que trabaja. Después queda completado.
  const status = (at: number) => (step > at ? "done" : step === at ? "run" : "idle");
  const node = (at: number, icon: IconSvgElement, title: string, text: string, extra?: ReactNode) => (
    <div className="flow-node" data-status={status(at)}>
      <p>
        <span className="flow-icon">
          <Icon icon={icon} size={15} />
        </span>
        <strong>{title}</strong>
        <span className="flow-status">{status(at) === "done" ? <Icon icon={CheckmarkCircle02Icon} size={16} /> : <i />}</span>
      </p>
      <small>{text}</small>
      {extra}
    </div>
  );
  const edge = (d: string, at: number) => (
    <path d={d} data-on={step >= at} vectorEffect="non-scaling-stroke" />
  );
  const links = (paths: ReactNode) => (
    <svg className="flow-edges" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true">
      {paths}
    </svg>
  );

  return (
    <div ref={ref} className="flow">
      {node(0, CursorPointer01Icon, "Toca tu enlace", "Desde tu bio o un QR")}
      {links(
        <>
          {edge("M50 0 C50 20 25 14 25 34", 1)}
          {edge("M50 0 C50 20 75 14 75 34", 1)}
        </>,
      )}
      <div className="flow-pair">
        {node(1, Search01Icon, "Mira", "Productos y precios")}
        {node(1, Location01Icon, "Revisa", "Horario y mapa")}
      </div>
      {links(
        <>
          {edge("M25 0 C25 20 50 14 50 34", 2)}
          {edge("M75 0 C75 20 50 14 50 34", 2)}
        </>,
      )}
      {node(2, ShoppingBag01Icon, "Arma su pedido", "2 productos · $65")}
      {links(edge("M50 0 L50 34", 3))}
      {node(
        4,
        UserCheck01Icon,
        step > 4 ? "Confirmado" : "Tú confirmas",
        step > 4 ? "El pedido queda apartado" : "¿Aceptas el pedido?",
        <button type="button" className="approve" disabled={step !== 3 && step !== 4} onClick={() => setStep(5)}>
          {step > 4 ? "Listo ✓" : "Confirmar"}
        </button>,
      )}
    </div>
  );
}

/* ---------- 6. PDF contra tu página ---------- */

const shelf = [
  ["jacket", "Chaqueta Noche", 64],
  ["sneaker", "Botas Ruta", 52],
  ["bag", "Bolso Carmín", 27],
  ["watch", "Reloj Claro", 45],
] as const;

function CompareDemo() {
  const [ref, live] = useLive();
  const [split, setSplit] = useState(50);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!live || !auto) return;
    let frame = 0;
    let start = 0;
    const sway = (now: number) => {
      start ||= now;
      setSplit(50 + Math.sin((now - start) / 1100) * 28);
      frame = requestAnimationFrame(sway);
    };
    frame = requestAnimationFrame(sway);
    return () => cancelAnimationFrame(frame);
  }, [live, auto]);

  return (
    <div ref={ref} className="compare" style={{ "--split": `${split}%` } as CSSProperties}>
      <ul className="compare-page" aria-hidden="true">
        {shelf.map(([photo, name, price]) => (
          <li key={photo}>
            <img src={`/photos/${photo}.jpg`} alt="" loading="lazy" />
            <span>{name}</span>
            <b>${price}</b>
          </li>
        ))}
      </ul>
      <div className="compare-pdf" aria-hidden="true">
        <p>catalogo_FINAL_v3.pdf · página 1 de 14</p>
        <div className="paper">
          {Array.from({ length: 4 }, (_, block) => (
            <span key={block}>
              <img src={`/photos/${shelf[block]![0]}.jpg`} alt="" loading="lazy" />
              <i />
              <i />
              <i />
              <i />
            </span>
          ))}
        </div>
      </div>
      <span className="compare-handle" aria-hidden="true">
        <i>‹ ›</i>
      </span>
      <span className="compare-tag left" aria-hidden="true">
        PDF
      </span>
      <span className="compare-tag right" aria-hidden="true">
        Tu página
      </span>
      <input
        type="range"
        min="4"
        max="96"
        value={Math.round(split)}
        aria-label="Comparar el PDF con tu página"
        onChange={(event) => {
          setAuto(false);
          setSplit(Number(event.target.value));
        }}
        onPointerDown={() => setAuto(false)}
      />
    </div>
  );
}

export default function SolutionsBento() {
  return (
    <ul className="tiles">
      <Card area="chat" title="Del «¿me pasas el catálogo?» al pedido" visual={<ChatDemo />}>
        Envías un enlace. Tu cliente mira productos y precios por su cuenta y te escribe con lo que quiere.
      </Card>
      <Card area="channels" title="Un enlace para todos tus canales" visual={<ChannelRows />}>
        El mismo enlace en tu bio, tus estados, tu ficha del mapa y tus empaques.
      </Card>
      <Card area="access" tone="blue" title="Se abre sin permisos ni esperas" visual={<AccessDemo />}>
        Un archivo de Drive restringido solo lo abre quien tiene permiso (
        <a href="https://support.google.com/drive/answer/2494822?hl=es-419" target="_blank" rel="noopener">
          ayuda de Google
        </a>
        ) y un artículo de WhatsApp se ve cuando lo aprueban (
        <a href="https://faq.whatsapp.com/833697274483076/?locale=es_LA" target="_blank" rel="noopener">
          ayuda de WhatsApp
        </a>
        ). Tu página pública no depende de eso.
      </Card>
      <Card area="price" title="Pides un cambio y se ve en tu enlace" visual={<PriceDemo />}>
        Nos envías el precio nuevo y lo publicamos. La dirección es la misma, sin copias viejas circulando. Pruébalo.
      </Card>
      <Card area="flow" title="Del enlace a la venta" visual={<FlowDemo />}>
        Un recorrido corto y ordenado. Tu cliente avanza solo y tú entras a confirmar.
      </Card>
      <Card area="compare" title="El PDF contra tu página" visual={<CompareDemo />}>
        Arrastra y compara: uno pide descargar y hacer zoom; la otra se recorre con el pulgar.
      </Card>
    </ul>
  );
}
