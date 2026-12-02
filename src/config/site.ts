import brand from "../brand/brand.json";

/**
 * TODO LO QUE PUEDES CAMBIAR DE TU MARCA ESTÁ AQUÍ.
 * El nombre vive en src/brand/brand.json (después ejecuta `pnpm brand`).
 */
export const site = {
  name: brand.name,
  title: `${brand.name} — Tu perfil y catálogo en un solo enlace`,
  tagline: "Tu negocio, ordenado en un solo enlace.",
  description:
    "Deja de mandar a tus clientes a WhatsApp o Google Drive. Creamos tu perfil, catálogo y enlaces en una sola página con tu marca.",
  /** Dirección de ejemplo que se muestra en la demo. */
  demoDomain: "tunegocio.com",
  contact: {
    /** URL que recibe el formulario por POST (Web3Forms, Formspree, tu API…). Tiene prioridad. */
    formEndpoint: "https://api.web3forms.com/submit",
    /** Campos fijos que ese servicio pide. Web3Forms: { access_key: "tu-clave" }. */
    /** Clave pública de Web3Forms: puede estar en el código de la página; solo sirve para enviar a tu correo. */
    campos: { access_key: "11f8f4eb-5c62-4737-91f3-68d52d33920b" } as Record<string, string>,
    /** Si no hay servicio, el formulario abre el correo del cliente hacia esta dirección. */
    email: "",
  },
  /**
   * Quién responde por los datos (lo exige la Ley 1581). Llénalo antes de publicar:
   * lo que dejes vacío no aparece en la política de privacidad.
   */
  legal: {
    /** Tu nombre completo o razón social. */
    responsable: "",
    /** Cédula o NIT. */
    documento: "",
    /** Correo para consultas y reclamos sobre datos. */
    correo: "",
    ciudad: "",
  },
  /** Redes de tu marca. Las que estén vacías no se muestran. */
  social: {
    instagram: "",
    tiktok: "",
    facebook: "",
    youtube: "",
  },
} as const;

export const navLinks = [
  { label: "El problema", href: "/#problema" },
  { label: "Soluciones", href: "/#soluciones" },
  { label: "Cómo funciona", href: "/#proceso" },
  { label: "Para tu negocio", href: "/#negocios" },
  { label: "Planes", href: "/#planes" },
  { label: "Preguntas", href: "/#preguntas" },
] as const;
