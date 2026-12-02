import { Briefcase01Icon, PaintBrush01Icon, Restaurant01Icon, Store01Icon } from "@hugeicons/core-free-icons";

export const steps = [
  {
    title: "Nos mandas lo que ya tienes",
    text: "Tu logo, fotos, lista de precios o ese PDF que hoy reenvías. Desde ahí partimos.",
  },
  {
    title: "Armamos tu página",
    text: "Ordenamos tu perfil, tu catálogo y tus enlaces con tu marca. Tú revisas antes de publicar.",
  },
  {
    title: "Compartes un solo enlace",
    text: "En tu bio, tus estados, tu local y tus empaques. Quien entra ve todo antes de escribirte.",
  },
] as const;

export const businessTypes = [
  {
    id: "tiendas",
    label: "Tiendas",
    title: "Tu vitrina abierta siempre",
    text: "Ropa, accesorios, belleza u hogar: categorías, tallas, colores y precios visibles.",
    icon: Store01Icon,
  },
  {
    id: "comida",
    label: "Comida",
    title: "El menú sin PDF",
    text: "Platos con foto y precio que se leen en el celular, sin descargar archivos.",
    icon: Restaurant01Icon,
  },
  {
    id: "servicios",
    label: "Servicios",
    title: "Reservas con todo claro",
    text: "Barberías, consultorios, talleres o profesionales: servicios, duración, precios y cómo reservar.",
    icon: Briefcase01Icon,
  },
  {
    id: "creadores",
    label: "Creadores",
    title: "Un enlace, todo lo tuyo",
    text: "Portafolio, colaboraciones, productos digitales y redes reunidos con tu identidad.",
    icon: PaintBrush01Icon,
  },
] as const;

export const places = [
  { name: "Instagram", logo: "instagram", where: "En tu biografía", text: "Quien te descubre entra a tu catálogo con un toque.", action: "Para tu perfil" },
  { name: "WhatsApp", logo: "whatsapp", where: "En tu saludo y tus estados", text: "Respondes «¿precio?» con un enlace y el cliente elige solo.", action: "Para tus chats" },
  { name: "TikTok", logo: "tiktok", where: "En tu perfil", text: "Del video al producto sin pedir que te escriban primero.", action: "Para tus videos" },
  { name: "Facebook", logo: "facebook", where: "En tu página", text: "Publicaciones y anuncios apuntan al mismo lugar.", action: "Para tus publicaciones" },
  { name: "Google Maps", logo: "google-maps", where: "En tu ficha", text: "Quien te busca cerca ve qué vendes antes de ir.", action: "Para tu local" },
  { name: "Código QR", logo: "", where: "En mostrador y empaques", text: "La gente escanea y se lleva tu catálogo en el celular.", action: "Para imprimir" },
] as const;

export const faqs = [
  {
    q: "¿Reemplaza a WhatsApp?",
    a: "No. WhatsApp sigue siendo donde conversas. Tu página va antes: el cliente ve productos, precios y datos, y te escribe cuando quiere preguntar o pedir.",
  },
  {
    q: "¿Por qué no basta con un PDF o una carpeta de Google Drive?",
    a: "Un PDF cuesta leerlo en el celular y las copias que ya enviaste no se actualizan. En Drive, si el acceso está restringido, la persona no puede abrirlo. Una página tiene una sola dirección pública.",
  },
  {
    q: "¿Es una tienda en línea con pagos?",
    a: "Incluye perfil, catálogo y enlaces, y el pedido puede llegar a tu chat. Los cobros en línea no forman parte de estos planes.",
  },
  {
    q: "¿Qué necesito entregar?",
    a: "Tu logo si lo tienes, la lista de productos o servicios con precios, algunas fotos y tus enlaces.",
  },
  {
    q: "¿Mis clientes tienen que instalar algo?",
    a: "No. La página se abre en el navegador de su celular.",
  },
  {
    q: "¿Cómo cambio productos o precios después?",
    a: "Nos envías el cambio por WhatsApp y lo publicamos. El plan Catálogo incluye 12 cambios al mes, Negocio 25 y Perfil 2 al año.",
  },
  {
    q: "¿Cuánto cuesta?",
    a: "Perfil cuesta $99.900 el primer año. Catálogo tiene una creación de $249.000 más $59.900 al mes o $599.000 al año. Negocio, $549.000 de creación más $119.900 al mes o $1.199.000 al año. También hay Catálogo sin mensualidad por $399.000 el primer año.",
  },
] as const;
