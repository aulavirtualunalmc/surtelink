import type { Etiqueta } from "../../restaurantes/tipos";

const NOMBRES: Record<Etiqueta, string> = {
  recomendado: "De la casa",
  nuevo: "Nuevo",
  vegetariano: "Vegetariano",
  picante: "Picante",
};

export default function Etiquetas({ etiquetas }: { etiquetas?: Etiqueta[] }) {
  if (!etiquetas?.length) return null;
  return (
    <span className="r-etiquetas">
      {etiquetas.map((e) => (
        <span key={e} data-etiqueta={e}>
          {NOMBRES[e]}
        </span>
      ))}
    </span>
  );
}
