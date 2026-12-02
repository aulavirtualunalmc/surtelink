import type { Restaurante } from "../tipos";

/**
 * PLANTILLA PARA UN RESTAURANTE NUEVO
 * 1. Copia la carpeta _nuevo y ponle el nombre del restaurante, por ejemplo: la-fogata
 * 2. Reemplaza las fotos de fotos/ (cuadradas; la portada, horizontal).
 * 3. Cambia los datos de abajo.
 * Guía completa en docs/plantilla-restaurante.md
 */
export default {
  muestra: true,
  plan: "catalogo",
  nombre: "Nombre del restaurante",
  iniciales: "NR",
  frase: "Una frase corta sobre lo que cocinas.",
  ciudad: "Ciudad",
  direccion: "Dirección o barrio",
  mapa: "Barrio, Ciudad",
  whatsapp: "",
  color: "#7a2e0e",
  portada: "portada.jpg",
  horario: [{ dias: [1, 2, 3, 4, 5, 6], abre: "11:00", cierra: "21:00" }],
  enlaces: [
    { tipo: "instagram", texto: "Instagram", url: "" },
    { tipo: "whatsapp", texto: "Escríbenos", url: "" },
    { tipo: "google-maps", texto: "Cómo llegar", url: "" },
  ],
  servicios: ["mesa", "domicilio", "recoger"],
  mesas: 8,
  domicilio: { zonas: [{ nombre: "Barrio", valor: 4000 }], minimo: 20000, tiempo: "30 a 45 minutos" },
  recoger: { tiempo: "20 minutos" },
  reservas: { maximo: 8 },
  propina: 10,
  impuestos: "Precios en pesos colombianos, con impuestos incluidos.",
  pagos: ["Efectivo", "Nequi"],
  secciones: [{ id: "carta", nombre: "Nuestra carta" }],
  platos: [
    { id: "plato-1", nombre: "Plato 1", precio: 20000, seccion: "carta", fotos: ["1.jpg"] },
    { id: "plato-2", nombre: "Plato 2", precio: 22000, seccion: "carta", fotos: ["2.jpg"] },
    { id: "plato-3", nombre: "Plato 3", precio: 24000, seccion: "carta", fotos: ["3.jpg"] },
    { id: "plato-4", nombre: "Plato 4", precio: 9000, seccion: "carta", fotos: ["4.jpg"] },
    { id: "plato-5", nombre: "Plato 5", precio: 7000, seccion: "carta", fotos: ["5.jpg"] },
  ],
} satisfies Restaurante;
