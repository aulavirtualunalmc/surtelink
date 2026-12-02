import type { Tienda } from "../tipos";

/**
 * PLANTILLA PARA UNA TIENDA NUEVA (5 productos)
 * 1. Copia la carpeta _nueva y ponle el nombre de la tienda, por ejemplo: mi-tienda
 * 2. Reemplaza las fotos de fotos/ (JPG verticales; la portada, horizontal).
 * 3. Cambia los datos de abajo.
 * Guía completa en docs/plantilla-ropa.md
 */
export default {
  muestra: true,
  plan: "catalogo",
  nombre: "Nombre de la tienda",
  iniciales: "NT",
  frase: "Una frase corta sobre lo que vendes.",
  ciudad: "Ciudad",
  direccion: "Dirección o barrio",
  mapa: "Barrio, Ciudad",
  whatsapp: "",
  color: "#1f2a44",
  portada: "portada.jpg",
  horario: [{ dias: [1, 2, 3, 4, 5, 6], abre: "09:00", cierra: "19:00" }],
  enlaces: [
    { tipo: "instagram", texto: "Instagram", url: "" },
    { tipo: "whatsapp", texto: "Escríbenos", url: "" },
  ],
  entregas: ["envio", "recoger"],
  envios: "El valor y el tiempo del envío se confirman por WhatsApp.",
  cambios: "Escribe aquí las condiciones de cambio de la tienda.",
  pagos: ["Nequi", "Daviplata", "Efectivo"],
  categorias: [],
  productos: [
    { id: "producto-1", nombre: "Producto 1", precio: 50000, fotos: ["1.jpg"], tallas: ["S", "M", "L"] },
    { id: "producto-2", nombre: "Producto 2", precio: 60000, fotos: ["2.jpg"], tallas: ["S", "M", "L"] },
    { id: "producto-3", nombre: "Producto 3", precio: 70000, fotos: ["3.jpg"], tallas: ["S", "M", "L"] },
    { id: "producto-4", nombre: "Producto 4", precio: 80000, fotos: ["4.jpg"], tallas: ["S", "M", "L"] },
    { id: "producto-5", nombre: "Producto 5", precio: 90000, fotos: ["5.jpg"] },
  ],
} satisfies Tienda;
