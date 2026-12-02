import { site } from "../config/site";

/**
 * Textos legales de la web (Colombia). Se escriben una vez aquí y las tres páginas los muestran.
 * Los datos de quien responde (nombre, documento, correo) salen de `site.legal`.
 * Revísalos con un abogado antes de publicar: son una base seria, no asesoría jurídica.
 */

/** Fecha de la versión vigente. Cámbiala cuando modifiques los textos. */
export const legalVersion = "2026-12-01";
export const legalFecha = "1 de diciembre de 2026";

export interface Seccion {
  id: string;
  titulo: string;
  /** Párrafos de texto. */
  texto?: string[];
  /** Lista con viñetas, después de los párrafos. */
  lista?: string[];
}

export interface Documento {
  slug: "privacidad" | "terminos" | "cookies";
  titulo: string;
  resumen: string;
  secciones: Seccion[];
}

const { legal } = site;
const nombre = site.name;
const responsable = legal.responsable || `el equipo de ${nombre}`;
const contacto = legal.correo
  ? `el correo ${legal.correo}`
  : "el formulario de contacto de esta web (sección «Cuéntanos de tu negocio»)";
const datosResponsable = [
  legal.responsable && `Responsable: ${legal.responsable}`,
  legal.documento && `Documento o NIT: ${legal.documento}`,
  legal.ciudad && `Ciudad: ${legal.ciudad}`,
  legal.correo && `Correo: ${legal.correo}`,
].filter((linea): linea is string => Boolean(linea));

export const privacidad: Documento = {
  slug: "privacidad",
  titulo: "Política de privacidad y tratamiento de datos",
  resumen: `Qué datos te pedimos en ${nombre}, para qué los usamos, cuánto tiempo los guardamos y cómo ejercer tus derechos.`,
  secciones: [
    {
      id: "responsable",
      titulo: "Quién es el responsable",
      texto: [
        `${nombre} (en adelante «nosotros») es la responsable del tratamiento de los datos personales que se recogen en esta web. Esta política cumple la Ley 1581 de 2012, el Decreto 1377 de 2013 (hoy compilado en el Decreto 1074 de 2015) y las demás normas colombianas de protección de datos.`,
        ...(datosResponsable.length ? ["Datos del responsable:"] : []),
      ],
      lista: datosResponsable,
    },
    {
      id: "datos",
      titulo: "Qué datos recogemos",
      texto: ["Solo recogemos lo que escribes en el formulario de contacto:"],
      lista: [
        "Tu nombre y tu correo electrónico, para responderte.",
        "El nombre y el tipo de tu negocio, y el plan que te interesa, para preparar la propuesta.",
        "El mensaje que nos dejas sobre lo que vendes.",
        "La fecha en que aceptaste esta política y los términos, como constancia de tu autorización.",
      ],
    },
    {
      id: "no-sensibles",
      titulo: "Datos que no pedimos",
      texto: [
        "No te pedimos datos sensibles (salud, origen étnico, orientación política o religiosa, datos biométricos, etc.) ni datos de niños, niñas o adolescentes. Por favor no los escribas en el mensaje. Esta web está dirigida a personas mayores de edad.",
        "Tampoco te pedimos tarjetas ni claves. Los pagos se acuerdan directamente contigo, fuera de este formulario.",
      ],
    },
    {
      id: "finalidades",
      titulo: "Para qué usamos tus datos",
      lista: [
        "Responder tu solicitud y enviarte una propuesta del servicio.",
        "Crear, mantener y cobrar el servicio si decides contratarlo.",
        "Cumplir obligaciones legales, contables y tributarias.",
        "Atender reclamos, peticiones y consultas sobre tus datos.",
      ],
      texto: [
        "No vendemos ni alquilamos tus datos, y no los usamos para enviarte publicidad de terceros. Solo te escribiremos sobre tu solicitud.",
      ],
    },
    {
      id: "autorizacion",
      titulo: "Tu autorización",
      texto: [
        "Antes de enviar el formulario marcas una casilla para aceptar esta política y los términos. Esa casilla es tu autorización previa, expresa e informada para tratar tus datos con las finalidades de arriba. Sin ella no podemos recibir tu mensaje. Puedes retirarla cuando quieras (ver «Tus derechos»).",
      ],
    },
    {
      id: "encargados",
      titulo: "Quién más recibe tus datos",
      texto: [
        "Para que el formulario funcione usamos proveedores que tratan los datos en nuestro nombre (encargados del tratamiento):",
      ],
      lista: [
        "Web3Forms: recibe lo que escribes en el formulario y lo reenvía a nuestro correo. Sus servidores pueden estar fuera de Colombia, por lo que tus datos pueden transmitirse al exterior.",
        "El proveedor de correo electrónico donde recibimos tus mensajes.",
        "El proveedor de alojamiento de esta web, que ve datos técnicos de conexión (como la dirección IP) al servirte las páginas.",
      ],
    },
    {
      id: "transferencia",
      titulo: "Transferencia fuera de Colombia",
      texto: [
        "Al aceptar esta política autorizas la transmisión de tus datos a los proveedores indicados, aunque estén en otros países. Solo trabajamos con proveedores que tengan medidas de seguridad razonables y que traten los datos únicamente para prestarnos su servicio.",
        "Fuera de esos casos, solo entregamos tus datos a una autoridad que los pida con orden legal.",
      ],
    },
    {
      id: "conservacion",
      titulo: "Cuánto tiempo los guardamos",
      texto: [
        "Si no llegamos a trabajar juntos, borramos tus datos pasados 12 meses desde tu último mensaje. Si contratas el servicio, los guardamos mientras dure la relación y el tiempo que exijan las normas contables y tributarias (hoy, hasta 10 años). Si pides que los suprimamos, lo hacemos salvo que una norma nos obligue a conservarlos.",
      ],
    },
    {
      id: "derechos",
      titulo: "Tus derechos",
      texto: ["Como titular de los datos puedes, en cualquier momento:"],
      lista: [
        "Conocer, actualizar y rectificar tus datos.",
        "Pedir prueba de la autorización que nos diste.",
        "Saber qué uso les hemos dado.",
        "Revocar la autorización y pedir que borremos tus datos, cuando no haya un deber legal de conservarlos.",
        "Presentar quejas ante la Superintendencia de Industria y Comercio (SIC) por infracciones a la ley, después de haber reclamado primero con nosotros.",
        "Acceder gratis a tus datos al menos una vez cada mes.",
      ],
    },
    {
      id: "reclamos",
      titulo: "Cómo hacer una consulta o reclamo",
      texto: [
        `Escríbenos por ${contacto}. Indica tu nombre, tu correo y qué quieres (consultar, corregir, borrar o revocar). Respondemos las consultas en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles. Si necesitamos más tiempo, te avisamos el motivo y la nueva fecha, que no pasará de 5 días hábiles adicionales en consultas ni de 8 en reclamos.`,
        `Quien atiende estas solicitudes es ${responsable}.`,
      ],
    },
    {
      id: "seguridad",
      titulo: "Cómo cuidamos tus datos",
      texto: [
        "La web usa conexión cifrada (HTTPS), el formulario tiene un filtro contra mensajes automáticos y solo nosotros leemos los mensajes recibidos. Aun así, ninguna transmisión por internet es completamente segura. Si detectamos un incidente que afecte tus datos, te avisaremos y lo informaremos a la SIC cuando la ley lo exija.",
      ],
    },
    {
      id: "terceros",
      titulo: "Enlaces y mapas de terceros",
      texto: [
        "Las plantillas de demostración pueden mostrar un mapa de Google Maps y enlaces a WhatsApp, Instagram u otros sitios. Al usarlos, esos servicios aplican sus propias políticas de privacidad, que no controlamos.",
      ],
    },
    {
      id: "cambios",
      titulo: "Cambios a esta política",
      texto: [
        `Si cambiamos esta política, publicamos la nueva versión en esta página con su fecha. La versión actual es del ${legalFecha}.`,
      ],
    },
  ],
};

export const terminos: Documento = {
  slug: "terminos",
  titulo: "Términos y condiciones",
  resumen: `Las reglas para usar la web de ${nombre} y para contratar nuestro servicio de perfiles y catálogos digitales.`,
  secciones: [
    {
      id: "aceptacion",
      titulo: "Aceptación",
      texto: [
        `Al usar esta web o al enviar el formulario aceptas estos términos y la política de privacidad. Si no estás de acuerdo, por favor no uses el formulario. ${nombre} puede actualizar estos textos; la versión vigente es la publicada aquí.`,
      ],
    },
    {
      id: "servicio",
      titulo: "Qué ofrecemos",
      texto: [
        `${nombre} crea perfiles y catálogos digitales para negocios: una página con tus productos, precios, enlaces, mapa y pedido por WhatsApp. Los planes (Perfil, Catálogo y Negocio), sus precios, el número de fotos y lo que incluye cada uno están en la sección «Planes» de la web.`,
        "El servicio gratuito de esta web es la demostración y el formulario de contacto. Enviar el formulario no te obliga a comprar ni nos obliga a venderte: es una solicitud de información.",
      ],
    },
    {
      id: "contratacion",
      titulo: "Cómo se contrata",
      texto: [
        "El contrato empieza cuando acordamos contigo por escrito (correo o WhatsApp) el plan, el precio, el medio de pago y la fecha estimada de entrega. Los precios se expresan en pesos colombianos (COP) y pueden cambiar; el precio que vale es el que confirmamos por escrito antes de que pagues.",
        "Los plazos de entrega que aparecen en la web empiezan a contar desde que recibimos el pago inicial y todo el material que necesitamos (logo, fotos, precios y datos).",
      ],
    },
    {
      id: "material",
      titulo: "Tu material y tus responsabilidades",
      texto: ["Eres responsable de lo que nos entregas y de lo que se publica en tu página. Declaras que:"],
      lista: [
        "Eres dueño de las fotos, logos, textos y marcas que nos envías, o tienes permiso para usarlos.",
        "Lo que vendes y publicas es legal y no infringe derechos de terceros.",
        "La información de precios, existencias y contacto es veraz. Eres quien responde ante tus clientes por tus productos, envíos, garantías y devoluciones.",
      ],
    },
    {
      id: "prohibido",
      titulo: "Usos no permitidos",
      texto: ["No hacemos páginas para vender productos ilegales o falsificados, ni contenido engañoso, de odio, sexual explícito o que ponga en riesgo a menores. Podemos negarnos a publicar o retirar una página que incumpla esta regla."],
    },
    {
      id: "cambios-pagina",
      titulo: "Cambios y mantenimiento",
      texto: [
        "Cada plan incluye una cantidad de cambios (indicada en la web). Los cambios extra o pedidos que superen lo incluido se cotizan aparte. Las fotos adicionales por encima del límite del plan se cobran según los precios publicados en «Planes».",
      ],
    },
    {
      id: "pagos",
      titulo: "Pagos, mensualidad y cancelación",
      texto: [
        "El plan se paga como indica la web: un pago de creación y una mensualidad o anualidad por mantener la página publicada. Si no pagas la mensualidad, podemos suspender tu página hasta que te pongas al día.",
        "Puedes cancelar la mensualidad cuando quieras, avisándonos por escrito antes del siguiente cobro. No hacemos devoluciones por periodos ya pagados, salvo que la ley o un acuerdo escrito diga lo contrario.",
      ],
    },
    {
      id: "retracto",
      titulo: "Derecho de retracto y garantía",
      texto: [
        "Si eres consumidor y contratas a distancia, puedes ejercer el derecho de retracto dentro de los 5 días hábiles siguientes a la contratación (artículo 47 de la Ley 1480 de 2011), cuando la ley lo permita. No aplica a servicios cuya prestación ya empezó con tu consentimiento ni a trabajos hechos a la medida con tus especificaciones. Si ejerces el retracto en tiempo, devolvemos lo pagado menos el trabajo ya realizado.",
        "Si el servicio no cumple lo acordado, escríbenos y lo corregimos sin costo en un plazo razonable. Si no es posible corregirlo, acordamos una solución o la devolución proporcional.",
      ],
    },
    {
      id: "propiedad",
      titulo: "Propiedad intelectual",
      texto: [
        `El diseño de las plantillas, el código y la marca ${nombre} son nuestros, y no se pueden copiar, revender ni usar sin permiso. Tu logo, tus fotos y tus textos siguen siendo tuyos; nos autorizas a usarlos para crear y publicar tu página, y a mostrarla como ejemplo de nuestro trabajo salvo que nos pidas lo contrario.`,
        "Los nombres y logos de WhatsApp, Google, Instagram, Facebook, TikTok y otros son marcas de sus dueños. No tenemos relación con ellos.",
      ],
    },
    {
      id: "responsabilidad",
      titulo: "Límites de responsabilidad",
      texto: [
        "Trabajamos para que tu página esté siempre disponible, pero no podemos garantizar que nunca falle por causas fuera de nuestro control (caídas de proveedores, internet, WhatsApp o Google). No respondemos por las ventas que dejes de hacer ni por las decisiones que tomes con base en la web. Nuestra responsabilidad total frente a ti se limita al valor que pagaste por el servicio en los últimos 12 meses, sin perjuicio de lo que la ley no permita limitar.",
        "Las plantillas de demostración usan negocios, nombres, fotos y precios de ejemplo. No son tiendas reales ni se puede comprar en ellas.",
      ],
    },
    {
      id: "ley",
      titulo: "Ley aplicable y reclamos",
      texto: [
        `Estos términos se rigen por las leyes de Colombia. Si tienes una queja, escríbenos primero por ${contacto} para buscar un acuerdo. Como consumidor también puedes acudir a la Superintendencia de Industria y Comercio y a los jueces competentes.`,
      ],
    },
    {
      id: "vigencia",
      titulo: "Versión",
      texto: [`Versión vigente: ${legalFecha}.`],
    },
  ],
};

export const cookies: Documento = {
  slug: "cookies",
  titulo: "Política de cookies y almacenamiento",
  resumen: `Qué guarda ${nombre} en tu navegador. Spoiler: casi nada, y nada para publicidad.`,
  secciones: [
    {
      id: "que-son",
      titulo: "Qué son",
      texto: [
        "Las cookies y el almacenamiento local son pequeños datos que una web guarda en tu navegador para recordar cosas entre visitas.",
      ],
    },
    {
      id: "usamos",
      titulo: "Lo que usamos",
      texto: [
        "Esta web no usa cookies de publicidad, ni de seguimiento, ni herramientas de analítica de terceros. Por eso no te mostramos un aviso de cookies que aceptar.",
        "Las plantillas de demostración (tienda y restaurante) guardan en tu propio dispositivo, mediante el almacenamiento local del navegador, lo que tú eliges o escribes: tu talla, los productos de tu bolsa, tus favoritos y los datos del pedido (como tu nombre o tu dirección) para no repetirlos. Esos datos se quedan en tu aparato, no los recibimos y puedes borrarlos desde la configuración de tu navegador.",
      ],
    },
    {
      id: "terceros",
      titulo: "Servicios de terceros",
      texto: [
        "Algunas plantillas incluyen un mapa de Google Maps. Al cargarlo, Google puede guardar sus propias cookies según su política. Los enlaces a WhatsApp y a redes sociales te llevan a esos servicios, que aplican las suyas.",
      ],
    },
    {
      id: "controlar",
      titulo: "Cómo borrarlas o bloquearlas",
      texto: [
        "Desde la configuración de tu navegador puedes ver, borrar o bloquear cookies y datos del sitio. Si lo haces, las plantillas olvidarán tus preferencias, pero todo seguirá funcionando.",
        `Si más adelante añadimos analítica o publicidad, actualizaremos esta página y te pediremos tu permiso antes de activarla. Versión vigente: ${legalFecha}.`,
      ],
    },
  ],
};

export const documentos = { privacidad, terminos, cookies };
