import { gruposDeTallas, type Filtro, type Orden } from "../../tiendas/catalogo";

const ORDENES: { id: Orden; nombre: string }[] = [
  { id: "destacados", nombre: "Destacados" },
  { id: "menor", nombre: "Menor precio" },
  { id: "mayor", nombre: "Mayor precio" },
];

export default function Filtros({
  filtro,
  tallas,
  resultados,
  onCambiar,
  onListo,
}: {
  filtro: Filtro;
  tallas: string[];
  resultados: number;
  onCambiar: (filtro: Filtro) => void;
  onListo: () => void;
}) {
  const alternar = (talla: string) =>
    onCambiar({ ...filtro, tallas: filtro.tallas.includes(talla) ? filtro.tallas.filter((t) => t !== talla) : [...filtro.tallas, talla] });

  return (
    <div className="t-filtrar">
      <div className="t-filtrar-cuerpo">
        <h2>Filtrar y ordenar</h2>

        {/* Las tallas de letra y las numéricas no se mezclan. */}
        {gruposDeTallas(tallas).map((grupo) => (
          <fieldset key={grupo.nombre}>
            <legend>{grupo.nombre}</legend>
            <div className="t-opciones">
              {grupo.tallas.map((talla) => (
                <label key={talla} className="t-talla">
                  <input type="checkbox" checked={filtro.tallas.includes(talla)} onChange={() => alternar(talla)} />
                  <span>{talla}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <fieldset>
          <legend>Ordenar por</legend>
          <div className="t-opciones">
            {ORDENES.map((orden) => (
              <label key={orden.id} className="t-chip">
                <input type="radio" name="orden" checked={filtro.orden === orden.id} onChange={() => onCambiar({ ...filtro, orden: orden.id })} />
                <span>{orden.nombre}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="t-interruptor">
          <span>Ocultar agotados</span>
          <input
            type="checkbox"
            role="switch"
            checked={filtro.soloDisponibles}
            onChange={() => onCambiar({ ...filtro, soloDisponibles: !filtro.soloDisponibles })}
          />
        </label>
      </div>

      <div className="t-pie-ventana t-dos">
        <button
          type="button"
          className="t-boton t-boton-linea"
          onClick={() => onCambiar({ ...filtro, tallas: [], orden: "destacados", soloDisponibles: false })}
        >
          Limpiar
        </button>
        <button type="button" className="t-boton t-boton-marca" onClick={onListo}>
          {resultados === 1 ? "Ver 1 producto" : `Ver ${resultados} productos`}
        </button>
      </div>
    </div>
  );
}
