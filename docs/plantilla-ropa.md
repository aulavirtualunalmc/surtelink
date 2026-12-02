# Plantilla de tienda de ropa

Cada tienda es una carpeta en `src/tiendas/`. La muestra está en `src/tiendas/luna-moda/` y se ve en
`http://localhost:4321/tienda/luna-moda/` (con `pnpm dev` encendido).

## Crear la demo de un negocio (5 productos)

1. **Pide permiso** para usar su nombre y sus fotos antes de publicar. Mientras tanto, muéstrala en tu equipo.
2. Copia la carpeta `src/tiendas/_nueva` y ponle el nombre del negocio, en minúsculas y con guiones:
   `src/tiendas/boutique-sara`. Ese nombre queda en el enlace: `/tienda/boutique-sara/`.
3. Reemplaza las fotos de `fotos/`, conservando los nombres `1.jpg` a `5.jpg` y `portada.jpg`.
   - JPG, PNG o WebP. Las fotos HEIC del iPhone hay que convertirlas a JPG.
   - Productos en vertical y portada en horizontal. Se reducen y optimizan solas.
   - Portada: en computador se ve a la derecha y se funde hacia el texto, así que lo importante debe quedar al
     centro o a la derecha, mejor sobre un fondo claro.
   - Si tienes una segunda foto (detalle o espalda), agrégala: `fotos: ["1.jpg", "1-detalle.jpg"]`.
4. Abre `tienda.ts` y cambia nombre, iniciales, frase, ciudad, color, horario y productos.
5. Ejecuta `pnpm dev` y revísala en el celular y en el computador.
6. Ejecuta `pnpm build`. Si un dato está mal (una foto que falta, una categoría que no existe), el mensaje
   dice cuál es.

Si `pnpm dev` ya estaba encendido y la tienda nueva no aparece, apágalo y vuelve a encenderlo.

## Datos importantes

| Campo | Para qué sirve |
|---|---|
| `muestra` | `true` muestra el aviso de ejemplo, enseña el mensaje del pedido antes de enviarlo y oculta la página de Google. Con un cliente que ya pagó: `false`. |
| `plan` | `"perfil"`: hasta 150 productos, sin pedido. `"catalogo"`: hasta 300, con pedido. `"negocio"`: sin límite. |
| `whatsapp` | Con indicativo y sin espacios: `573001234567`. Vacío en una muestra, WhatsApp deja elegir a quién enviar. |
| `color` | Color de la marca. Debe ser oscuro porque lleva texto blanco. |
| `mapa`, `ubicacion` | `mapa` es lo que se busca en Google Maps. Para señalar el local exacto agrega `ubicacion: { lat, lng }`: en Google Maps haz clic derecho sobre el sitio y toca las coordenadas para copiarlas. |
| `enlaces` | `url` vacía solo en muestras: el botón explica qué haría. |
| `precio` | En pesos y sin puntos: `89900`. |
| `precioAntes` | Si es mayor que `precio`, muestra la oferta y el porcentaje. |
| `tallas`, `tallasAgotadas` | Una talla agotada se ve tachada y no se puede pedir. |
| `agotado` | `true` deja el producto al final y sin opción de pedido. |
| `material`, `calce`, `modelo` | Opcionales: tela, cómo queda y medidas de quien posa. Pon solo datos reales. |
| `nuevo` | Muestra la etiqueta «Nuevo». |
| `categorias` | Con dos o más aparecen los filtros. Déjalo `[]` si son pocos productos. |

## Qué hace la página

- Perfil con portada, enlaces y estado «abierto o cerrado» según la hora de Colombia.
- Buscador, filtro por talla, orden por precio y opción de ocultar agotados.
- Productos guardados con el corazón, ofertas, colores y guía de tallas.
- Ficha con fotos deslizables y ampliables, envíos, cambios y prendas parecidas.
- Enlace propio para cada producto (`/tienda/mi-tienda/mi-prenda/`): al pegarlo en un chat se ve su foto y precio.
- Botón «+» en cada tarjeta para agregar sin abrir la prenda.
- Transiciones suaves; se apagan solas si el celular pide menos movimiento.
- Pedido armado que se envía por WhatsApp. El pedido, los datos de entrega, la talla y los guardados quedan en
  el celular del cliente; no llegan a ningún servidor.
- Código QR para compartir y descargar.
- Horario, envíos, cambios y medios de pago.
- Mapa real de Google en una ventana (al tocar la ubicación) y al final de la tienda, con «Cómo llegar». No necesita clave ni cuenta. El mapa carga contenido de Google, que puede usar cookies: menciónalo en la política de datos.

No cobra en línea, no descuenta inventario y no tiene panel: los cambios se hacen en `tienda.ts` y se vuelve a
publicar.

## Antes de entregarla a un cliente

- `muestra: false`, su número de WhatsApp y las direcciones reales de sus enlaces.
- El código QR toma la dirección donde esté abierta la página: descárgalo desde la web ya publicada.
- Envía un pedido de prueba desde un celular.

Las fotos de la muestra son de [Unsplash](https://unsplash.com/license). No las uses como si fueran productos
de un cliente.
