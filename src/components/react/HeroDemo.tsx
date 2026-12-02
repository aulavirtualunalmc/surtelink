import {
  Add01Icon,
  ArrowRight01Icon,
  CatalogueIcon,
  Clock01Icon,
  Link01Icon,
  Location01Icon,
  MinusSignIcon,
  PinIcon,
  QrCodeIcon,
  Search01Icon,
  Share08Icon,
  ShoppingBag01Icon,
  SidebarRightIcon,
  Store01Icon,
  Tick02Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";
import brand from "../../brand/brand.json";
import { demoBusinesses } from "../../data/demo";
import LaserFlow from "../vendor/react-bits/LaserFlow";

type View = "catalogo" | "perfil" | "enlaces";
type Cart = Record<string, number>;

const views: { id: View; label: string; icon: IconSvgElement }[] = [
  { id: "catalogo", label: "Catálogo", icon: CatalogueIcon },
  { id: "perfil", label: "Perfil", icon: UserCircleIcon },
  { id: "enlaces", label: "Enlaces", icon: Link01Icon },
];

const links = [
  { label: "WhatsApp", logo: "whatsapp" },
  { label: "Instagram", logo: "instagram" },
  { label: "TikTok", logo: "tiktok" },
  { label: "Facebook", logo: "facebook" },
  { label: "Cómo llegar", logo: "google-maps" },
];

function Icon({ icon, size = 18 }: { icon: IconSvgElement; size?: number }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.6} aria-hidden="true" />;
}

export default function HeroDemo({ domain }: { domain: string }) {
  const [businessId, setBusinessId] = useState(demoBusinesses[0]!.id);
  const [view, setView] = useState<View>("catalogo");
  const [query, setQuery] = useState("");
  // Empieza con un producto elegido para que se entienda el pedido de un vistazo.
  const [cart, setCart] = useState<Cart>({ dress: 1 });
  const [sent, setSent] = useState(false);
  const [beam, setBeam] = useState(0.86);
  const stage = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);

  const business = demoBusinesses.find((item) => item.id === businessId) ?? demoBusinesses[0]!;
  const chosen = business.products.filter((item) => cart[item.id]);
  const total = chosen.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0);
  const found = business.products.filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));

  // El haz cae cerca de la esquina derecha de la ventana, lejos del texto.
  useEffect(() => {
    const place = () => {
      const box = surface.current?.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      if (box) setBeam((box.left + box.width * 0.955) / width);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  const select = (id: string) => {
    setBusinessId(id);
    setView("catalogo");
    setQuery("");
    setCart({});
    setSent(false);
  };

  const change = (id: string, step: number) => {
    setSent(false);
    setCart((current) => ({ ...current, [id]: Math.max(0, (current[id] ?? 0) + step) }));
  };

  return (
    <div ref={stage} className="stage">
      <div className="stage-laser" aria-hidden="true">
        <LaserFlow
          surfaceRef={surface}
          beamPosition={beam}
          color={brand.colors.blue}
          intensity={1.55}
          beamWidth={1.1}
          flare={1.4}
          spread={1.25}
          spill={1}
          fog={0.22}
          dust={1.4}
          streaks={1.3}
          dots={1}
          pulse={1.2}
          speed={1.3}
          seed={3}
          mouseInteraction={false}
        />
      </div>

      <div ref={surface} id="demo" className="app">
        <nav className="app-rail" aria-label="Secciones de la demo">
          <span className="app-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-pressed={view === item.id}
              onClick={() => setView(item.id)}
            >
              <Icon icon={item.icon} size={19} />
            </button>
          ))}
          <span className="app-rail-end" aria-hidden="true">
            <Icon icon={QrCodeIcon} size={19} />
            <Icon icon={Share08Icon} size={19} />
            <span className="app-rail-avatar">
              <Icon icon={Store01Icon} size={17} />
            </span>
          </span>
        </nav>

        <aside className="app-list" aria-label="Negocios de ejemplo">
          <label className="app-search">
            <Icon icon={Search01Icon} size={16} />
            <input
              value={query}
              placeholder="Buscar producto"
              aria-label="Buscar producto"
              onChange={(event) => {
                setQuery(event.target.value);
                setView("catalogo");
              }}
            />
          </label>
          <p className="app-list-title">Páginas de ejemplo</p>
          <div className="app-list-items">
            {demoBusinesses.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === business.id} onClick={() => select(item.id)}>
                <img src={item.photo} alt="" width="42" height="42" />
                <span>
                  <strong>
                    {item.name}
                    <em>{item.kind}</em>
                  </strong>
                  <small>{item.preview}</small>
                </span>
              </button>
            ))}
          </div>
        </aside>

        <div className="app-main">
          <div className="app-bar">
            <span className="app-tab">
              <img src={business.photo} alt="" width="22" height="22" />
              {business.name}
              <em>· {views.find((item) => item.id === view)?.label}</em>
            </span>
            <span className="app-url">
              {domain}/<b>{business.id}</b>
            </span>
            <span className="app-bar-icons" aria-hidden="true">
              <Icon icon={PinIcon} size={17} />
              <Icon icon={SidebarRightIcon} size={17} />
            </span>
          </div>

          <div className="app-content">
            <section className="app-page" aria-live="polite">
              {view === "catalogo" && (
                <>
                  <header>
                    <h3>{business.name}</h3>
                    <p>{business.tagline}</p>
                  </header>
                  <ul className="app-grid">
                    {found.map((item) => (
                      <li key={item.id}>
                        <img src={item.photo} alt={item.name} width="260" height="260" loading="lazy" />
                        <span>
                          <strong>{item.name}</strong>
                          <small>{item.detail}</small>
                          <b>${item.price}</b>
                        </span>
                        <button type="button" aria-label={`Agregar ${item.name}`} onClick={() => change(item.id, 1)}>
                          <Icon icon={Add01Icon} size={15} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {found.length === 0 && <p className="app-empty">No hay productos con ese nombre.</p>}
                </>
              )}

              {view === "perfil" && (
                <div className="app-profile">
                  <img src={business.photo} alt="" width="96" height="96" />
                  <h3>{business.name}</h3>
                  <p>{business.tagline}</p>
                  <ul>
                    <li>
                      <Icon icon={Location01Icon} /> {business.city}
                    </li>
                    <li>
                      <Icon icon={Clock01Icon} /> {business.hours}
                    </li>
                  </ul>
                </div>
              )}

              {view === "enlaces" && (
                <div className="app-profile">
                  <img src={business.photo} alt="" width="96" height="96" />
                  <h3>{business.name}</h3>
                  <ul className="app-links">
                    {links.map((link) => (
                      <li key={link.label}>
                        <img src={`/logos/${link.logo}.svg`} alt="" width="22" height="22" />
                        {link.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <aside className="app-order" aria-label="Pedido de ejemplo" aria-live="polite">
              <p className="app-order-title">
                <Icon icon={ShoppingBag01Icon} size={16} /> Así te llega el pedido
              </p>
              {chosen.length === 0 ? (
                <p className="app-empty">Toca + en un producto para armar un pedido.</p>
              ) : (
                <>
                  <ul>
                    {chosen.map((item) => (
                      <li key={item.id}>
                        <img src={item.photo} alt="" width="34" height="34" />
                        <span>
                          <strong>{item.name}</strong>
                          <small>
                            {cart[item.id]} × ${item.price}
                          </small>
                        </span>
                        <button type="button" aria-label={`Quitar ${item.name}`} onClick={() => change(item.id, -1)}>
                          <Icon icon={MinusSignIcon} size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="app-message">
                    <p>Hola, vi su página y quiero:</p>
                    {chosen.map((item) => (
                      <p key={item.id}>
                        • {cart[item.id]} × {item.name}
                      </p>
                    ))}
                    <p>
                      <b>Total: ${total}</b>
                    </p>
                  </div>
                  <button type="button" className="app-send" onClick={() => setSent(true)} disabled={sent}>
                    {sent ? (
                      <>
                        <Icon icon={Tick02Icon} size={17} /> Pedido listo (demo)
                      </>
                    ) : (
                      <>
                        <img src="/logos/whatsapp.svg" alt="" width="18" height="18" /> Enviar por WhatsApp
                        <Icon icon={ArrowRight01Icon} size={15} />
                      </>
                    )}
                  </button>
                </>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
