export interface DemoProduct {
  id: string;
  name: string;
  detail: string;
  price: number;
  photo: string;
}

export interface DemoBusiness {
  id: string;
  name: string;
  kind: string;
  preview: string;
  tagline: string;
  photo: string;
  city: string;
  hours: string;
  products: DemoProduct[];
}

const photo = (name: string) => `/photos/${name}.jpg`;
const product = (id: string, name: string, detail: string, price: number): DemoProduct => ({
  id,
  name,
  detail,
  price,
  photo: photo(id),
});

/** Negocios y precios ficticios: solo muestran cómo se ve una página. */
export const demoBusinesses: DemoBusiness[] = [
  {
    id: "luna",
    name: "Luna Moda",
    kind: "Ropa",
    preview: "6 productos publicados",
    tagline: "Prendas y accesorios para todos los días.",
    photo: photo("dress"),
    city: "Centro comercial, local 12",
    hours: "Lunes a sábado · 10:00 – 20:00",
    products: [
      product("dress", "Vestido Brisa", "Tallas S a L", 38),
      product("jacket", "Chaqueta Noche", "Cuero vegano", 64),
      product("tshirt", "Camiseta Básica", "5 colores", 14),
      product("sneaker", "Botas Ruta", "36 al 42", 52),
      product("bag", "Bolso Carmín", "Con correa", 27),
      product("watch", "Reloj Claro", "Correa de silicona", 45),
    ],
  },
  {
    id: "brasa",
    name: "Brasa y Pan",
    kind: "Comida",
    preview: "Menú del día actualizado",
    tagline: "Hamburguesas al carbón y café de la casa.",
    photo: photo("burger"),
    city: "Avenida principal 240",
    hours: "Martes a domingo · 12:00 – 23:00",
    products: [
      product("burger", "Hamburguesa clásica", "Doble queso", 9),
      product("pizza", "Pizza de la casa", "Mediana", 12),
      product("fries", "Papas con parmesano", "Para compartir", 5),
      product("salad", "Ensalada huerta", "Opción vegana", 8),
      product("coffee", "Café frío", "400 ml", 4),
      product("cupcake", "Cupcakes", "Caja de 4", 7),
    ],
  },
  {
    id: "nova",
    name: "Nova Barber",
    kind: "Servicios",
    preview: "Horarios y precios visibles",
    tagline: "Cortes con cita, sin esperas.",
    photo: photo("barbershop"),
    city: "Calle 8, segundo piso",
    hours: "Todos los días · 9:00 – 19:00",
    products: [
      product("haircut", "Corte y diseño", "45 min", 14),
      product("clippers", "Afeitado clásico", "30 min", 10),
      product("beard", "Kit de cuidado", "Para casa", 26),
      product("barbershop", "Servicio completo", "75 min", 22),
    ],
  },
  {
    id: "mara",
    name: "Mara Estudio",
    kind: "Creadora",
    preview: "Portafolio y asesorías",
    tagline: "Fotografía, guías y asesorías para marcas.",
    photo: photo("camera"),
    city: "Atención en línea",
    hours: "Lunes a viernes",
    products: [
      product("camera", "Sesión de marca", "2 horas", 90),
      product("laptop", "Diseño de portada", "3 propuestas", 40),
      product("book", "Guía de contenido", "Descargable", 15),
      product("headphones", "Asesoría en línea", "45 min", 35),
    ],
  },
];
