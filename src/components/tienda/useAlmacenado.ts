import { useEffect, useState } from "react";

/**
 * Un estado que se recuerda en el celular de quien visita.
 * `leer` revisa lo guardado, porque puede ser antiguo o estar dañado.
 */
export function useAlmacenado<T>(clave: string, inicial: T, leer: (guardado: unknown) => T) {
  const [valor, setValor] = useState(inicial);
  const [leido, setLeido] = useState(false);

  useEffect(() => {
    try {
      const texto = localStorage.getItem(clave);
      if (texto !== null) setValor(leer(JSON.parse(texto)));
    } catch {
      /* Sin almacenamiento, dura lo que dure la visita. */
    }
    setLeido(true);
    // Solo se lee una vez por clave.
  }, [clave]);

  useEffect(() => {
    if (!leido) return;
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      /* Ver arriba. */
    }
  }, [clave, leido, valor]);

  return [valor, setValor] as const;
}
