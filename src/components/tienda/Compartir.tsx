import { Copy01Icon, Share08Icon } from "@hugeicons/core-free-icons";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Icono } from "./ui";

export default function Compartir({ nombre, ruta, onCopiar }: { nombre: string; ruta: string; onCopiar: (enlace: string) => void }) {
  // Solo se muestra en el navegador, así que window existe.
  const enlace = `${window.location.origin}${ruta}`;
  const [qr, setQr] = useState("");

  useEffect(() => {
    // Imagen grande para que también sirva impresa.
    QRCode.toDataURL(enlace, { width: 1200, margin: 2, errorCorrectionLevel: "M" }).then(setQr, () => setQr(""));
  }, [enlace]);

  const archivo = `qr-${nombre.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;

  return (
    <div className="t-compartir">
      <h2>Comparte {nombre}</h2>
      <p className="t-suave">Escanea el código o copia el enlace.</p>
      <div className="t-qr">{qr && <img src={qr} alt={`Código QR de ${nombre}`} width="220" height="220" />}</div>
      <p className="t-enlace">{enlace.replace(/^https?:\/\//, "")}</p>
      <button type="button" className="t-boton t-boton-marca" onClick={() => onCopiar(enlace)}>
        <Icono icono={Copy01Icon} tam={18} /> Copiar enlace
      </button>
      {"share" in navigator && (
        <button type="button" className="t-boton t-boton-linea" onClick={() => navigator.share({ title: nombre, url: enlace }).catch(() => {})}>
          <Icono icono={Share08Icon} tam={18} /> Compartir
        </button>
      )}
      {qr && (
        <a className="t-texto-boton" href={qr} download={archivo}>
          Descargar QR para imprimir
        </a>
      )}
    </div>
  );
}
