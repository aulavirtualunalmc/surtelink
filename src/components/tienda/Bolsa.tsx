import { Add01Icon, Delete02Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { useState, type SyntheticEvent } from "react";
import { claveDe, detalleDe, enlaceWhatsApp, mensajePedido, pesos, total, type DatosPedido, type Linea } from "../../tiendas/pedido";
import type { Entrega, TiendaLista } from "../../tiendas/tipos";
import { Foto, Icono } from "./ui";

const ENTREGAS: Record<Entrega, string> = { envio: "Envío a domicilio", recoger: "Recojo en la tienda" };

type Errores = Partial<Record<"nombre" | "direccion", string>>;

export default function Bolsa({
  tienda,
  bolsa,
  datos,
  onDatos,
  onCantidad,
  onReponer,
  onAbrir,
  onSeguir,
  onVaciar,
}: {
  tienda: TiendaLista;
  bolsa: Linea[];
  datos: DatosPedido;
  onDatos: (datos: DatosPedido) => void;
  onCantidad: (clave: string, cantidad: number) => void;
  onReponer: (linea: Linea) => void;
  onAbrir: (id: string) => void;
  onSeguir: () => void;
  onVaciar: () => void;
}) {
  const [paso, setPaso] = useState<"pedido" | "muestra" | "enviado">("pedido");
  const [quitada, setQuitada] = useState<Linea>();
  const [errores, setErrores] = useState<Errores>({});
  const [conNota, setConNota] = useState(Boolean(datos.nota));

  const nombreDe = (id: string) => tienda.productos.find((p) => p.id === id)?.nombre;

  const deshacer = quitada && (
    <p className="t-deshacer" role="status">
      <span>Quitaste {nombreDe(quitada.id)}.</span>
      <button
        type="button"
        onClick={() => {
          onReponer(quitada);
          setQuitada(undefined);
        }}
      >
        Deshacer
      </button>
    </p>
  );

  if (!bolsa.length) {
    return (
      <div className="t-bolsa t-vacia">
        <h2>Tu pedido está vacío</h2>
        <p>Elige una prenda y su talla para empezar.</p>
        {deshacer}
        <button type="button" className="t-boton t-boton-marca" onClick={onSeguir}>
          Ver productos
        </button>
      </div>
    );
  }

  const mensaje = mensajePedido(tienda.nombre, bolsa, tienda.productos, datos);
  const enlace = enlaceWhatsApp(tienda.whatsapp, mensaje);

  const escribir = (campo: "nombre" | "direccion" | "nota") => (event: { target: { value: string } }) => {
    onDatos({ ...datos, [campo]: event.target.value });
    if (campo !== "nota") setErrores((actuales) => ({ ...actuales, [campo]: undefined }));
  };

  const enviar = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const faltan: Errores = {
      nombre: datos.nombre.trim() ? undefined : "Escribe tu nombre.",
      direccion: datos.entrega === "recoger" || datos.direccion.trim() ? undefined : "Escribe a dónde te lo enviamos.",
    };
    setErrores(faltan);
    const primero = (["nombre", "direccion"] as const).find((campo) => faltan[campo]);
    if (primero) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${primero}"]`)?.focus();
      return;
    }
    // En las muestras se enseña primero cómo le llega el pedido al negocio.
    if (tienda.muestra) return setPaso("muestra");
    setPaso("enviado");
    window.location.href = enlace;
  };

  if (paso !== "pedido") {
    return (
      <div className="t-bolsa">
        <h2>{paso === "muestra" ? "Así te llega el pedido" : "Falta un toque"}</h2>
        <p className="t-suave">
          {paso === "muestra"
            ? "El cliente toca «enviar» y recibes este mensaje en tu WhatsApp, ya armado."
            : "En WhatsApp, toca «enviar» para que la tienda reciba tu pedido."}
        </p>
        <div className="t-chat">
          <p>{mensaje}</p>
        </div>
        <a className="t-boton t-boton-marca" href={enlace} target="_blank" rel="noopener">
          <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
          {paso === "muestra" ? "Probar en WhatsApp" : "Abrir WhatsApp otra vez"}
        </a>
        <button type="button" className="t-boton t-boton-linea" onClick={() => setPaso("pedido")}>
          Volver al pedido
        </button>
        {paso === "enviado" && (
          <button type="button" className="t-texto-boton" onClick={onVaciar}>
            Ya lo envié, vaciar mi pedido
          </button>
        )}
      </div>
    );
  }

  const campo = (nombre: "nombre" | "direccion", etiqueta: string, autocompletar: string) => (
    <label className="t-campo">
      <span>{etiqueta}</span>
      <input
        name={nombre}
        autoComplete={autocompletar}
        value={datos[nombre]}
        onChange={escribir(nombre)}
        aria-invalid={Boolean(errores[nombre])}
        aria-describedby={errores[nombre] ? `error-${nombre}` : undefined}
      />
      {errores[nombre] && (
        <small className="t-error" id={`error-${nombre}`} role="alert">
          {errores[nombre]}
        </small>
      )}
    </label>
  );

  return (
    <form className="t-bolsa" onSubmit={enviar} noValidate>
      <h2>Tu pedido</h2>

      {deshacer}

      <ul className="t-lineas">
        {bolsa.map((linea) => {
          const producto = tienda.productos.find((p) => p.id === linea.id)!;
          const clave = claveDe(linea);
          const ultima = linea.cantidad === 1;
          return (
            <li key={clave}>
              <button type="button" className="t-linea-foto" onClick={() => onAbrir(producto.id)} aria-label={`Ver ${producto.nombre}`}>
                <Foto producto={producto} tamanos="68px" />
              </button>
              <div>
                <b>{producto.nombre}</b>
                <small>{detalleDe(linea)}</small>
                <span>{pesos(producto.precio * linea.cantidad)}</span>
              </div>
              <div className="t-cantidad">
                <button
                  type="button"
                  aria-label={ultima ? `Quitar ${producto.nombre}` : `Quitar uno de ${producto.nombre}`}
                  onClick={() => {
                    setQuitada(ultima ? linea : undefined);
                    onCantidad(clave, linea.cantidad - 1);
                  }}
                >
                  <Icono icono={ultima ? Delete02Icon : MinusSignIcon} tam={16} />
                </button>
                <output>{linea.cantidad}</output>
                <button type="button" onClick={() => onCantidad(clave, linea.cantidad + 1)} aria-label={`Agregar uno de ${producto.nombre}`}>
                  <Icono icono={Add01Icon} tam={16} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <button type="button" className="t-texto-boton" onClick={onSeguir}>
        Agregar más prendas
      </button>

      {tienda.entregas.length > 1 && (
        <fieldset>
          <legend>¿Cómo lo recibes?</legend>
          <div className="t-segmentos">
            {tienda.entregas.map((entrega) => (
              <label key={entrega}>
                <input type="radio" name="entrega" checked={datos.entrega === entrega} onChange={() => onDatos({ ...datos, entrega })} />
                <span>{ENTREGAS[entrega]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="t-grupo">
        {campo("nombre", "Tu nombre", "name")}
        {datos.entrega === "envio" ? (
          campo("direccion", "Dirección, barrio y ciudad", "street-address")
        ) : (
          <p className="t-recoger">
            Recoges en <b>{tienda.direccion}</b>, {tienda.ciudad}.
          </p>
        )}
      </div>

      {tienda.pagos.length > 0 && (
        <fieldset>
          <legend>¿Cómo prefieres pagar? (opcional)</legend>
          <div className="t-opciones">
            {tienda.pagos.map((pago) => (
              <label key={pago} className="t-chip">
                {/* Nada viene marcado, y tocar otra vez la opción la quita. */}
                <input
                  type="checkbox"
                  name="pago"
                  checked={datos.pago === pago}
                  onChange={() => onDatos({ ...datos, pago: datos.pago === pago ? "" : pago })}
                />
                <span>{pago}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {conNota ? (
        <label className="t-campo">
          <span>Nota para la tienda</span>
          <textarea name="nota" rows={2} value={datos.nota} onChange={escribir("nota")} />
        </label>
      ) : (
        <button type="button" className="t-texto-boton" onClick={() => setConNota(true)}>
          Agregar una nota
        </button>
      )}

      <p className="t-suave t-centro">No pagas nada aquí. Tus datos quedan en este celular para tu próximo pedido.</p>

      <div className="t-pie-ventana">
        <div className="t-total">
          <span>
            Total{datos.entrega === "envio" && <small>El envío se confirma por WhatsApp</small>}
          </span>
          <b>{pesos(total(bolsa, tienda.productos))}</b>
        </div>
        <button type="submit" className="t-boton t-boton-marca">
          <img src="/logos/whatsapp.svg" alt="" width="20" height="20" />
          {tienda.muestra ? "Ver cómo llega el pedido" : "Enviar pedido por WhatsApp"}
        </button>
      </div>
    </form>
  );
}
