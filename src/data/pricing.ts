/**
 * PRECIOS Y CONDICIONES (pesos colombianos). Cambia aquí y se actualiza toda la web.
 * Los márgenes y las fuentes están en docs/precios-colombia.md.
 */
export const money = (value: number) => `$${value.toLocaleString("es-CO")}`;

export interface Plan {
  id: string;
  name: string;
  summary: string;
  /** Pago de creación. En Perfil es el precio del primer año. */
  setup: number;
  /** Cuotas. Si no hay, el plan se renueva una vez al año por `renewal`. */
  recurring?: { monthly: number; yearly: number };
  renewal?: number;
  deliveryDays: number;
  features: string[];
  /** Beneficios que solo aplican pagando anual. */
  yearlyOnly?: string[];
  note?: string;
  featured?: boolean;
}

export const plans: Plan[] = [
  {
    id: "perfil",
    name: "Perfil",
    summary: "Para presentarte y mostrar tus productos.",
    setup: 99900,
    renewal: 59900,
    deliveryDays: 3,
    features: [
      "Hasta 150 fotos de productos, con precio",
      "Diseño genérico, con tu logo y tus datos",
      "Hasta 8 enlaces",
      "Mapa y horarios",
      "Código QR para imprimir",
      "2 cambios al año",
    ],
  },
  {
    id: "catalogo",
    name: "Catálogo",
    summary: "Para vender con tus productos bien ordenados.",
    setup: 249000,
    recurring: { monthly: 59900, yearly: 599000 },
    deliveryDays: 5,
    features: [
      "Hasta 300 fotos de productos, con categorías",
      "Diseño personalizado para tu negocio",
      "Perfil, enlaces, mapa y horarios",
      "Pedido que llega armado a tu WhatsApp",
      "Código QR para imprimir",
      "12 cambios al mes",
    ],
    yearlyOnly: ["Dominio propio"],
    featured: true,
  },
  {
    id: "negocio",
    name: "Negocio",
    summary: "Para crecer sin tope de fotos.",
    setup: 549000,
    recurring: { monthly: 119900, yearly: 1199000 },
    deliveryDays: 10,
    features: [
      "Más de 300 fotos de productos*",
      "Todo lo del plan Catálogo",
      "Diseño personalizado para tu negocio",
      "Ficha de Google Maps configurada",
      "25 cambios al mes",
      "Informe mensual y atención prioritaria",
    ],
    yearlyOnly: ["Dominio propio"],
    note: "* Cargamos las primeras 300 fotos en la creación. De la 301 en adelante, $49.900 cada 10 fotos.",
  },
];

export const oneTime = {
  name: "Catálogo sin mensualidad",
  price: 399000,
  renewal: 129900,
  text: "Hasta 300 fotos de productos y el primer año publicado. Pides cambios solo cuando los necesitas: 10 por $39.900.",
};

export const conditions = [
  { title: "Pagas en dos partes", text: "50 % al empezar y 50 % cuando apruebas tu página." },
  { title: "Revisas antes de publicar", text: "Y tienes 15 días de ajustes sin costo después." },
  { title: "Sin permanencia", text: "En la mensualidad, cancelas avisando con 30 días." },
  { title: "Lo tuyo es tuyo", text: "El dominio, las fotos y el contenido son tuyos." },
  { title: "Respuesta en un día hábil", text: "Te atendemos por WhatsApp en horario laboral." },
] as const;

export const extras = [
  { name: "10 fotos de productos extra (Catálogo y Negocio)", price: money(49900) },
  { name: "Cambio el mismo día", price: `+${money(20000)}` },
  { name: "Cambio adicional en Perfil", price: money(15000) },
  { name: "10 cambios en Catálogo sin mensualidad", price: money(39900) },
  { name: "Dominio propio, si tu plan no lo incluye", price: `${money(130000)} al año` },
] as const;
