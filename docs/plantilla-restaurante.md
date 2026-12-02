# Plantilla de restaurante

Cada restaurante es una carpeta en `src/restaurantes/`. La muestra está en `src/restaurantes/brasa-y-pan/`.

| Página | Dirección (con `pnpm dev`) |
|---|---|
| Carta con pedidos | `http://localhost:4321/restaurante/brasa-y-pan/` |
| Carta para imprimir | `…/brasa-y-pan/carta/` |
| QR de las mesas | `…/brasa-y-pan/mesas/` |
| Como si se escaneara la mesa 5 | `…/brasa-y-pan/?mesa=5` |

## Crear uno nuevo

1. **Pide permiso** para usar su nombre y sus fotos.
2. Copia `src/restaurantes/_nuevo` con el nombre del restaurante en minúsculas y guiones.
3. Reemplaza las fotos (`1.jpg` a `5.jpg` cuadradas; `portada.jpg` horizontal, con lo importante a la derecha y
   mejor sobre fondo oscuro).
4. Edita `restaurante.ts`.
5. `pnpm dev` para revisarlo y `pnpm build` para comprobar los datos: si algo está mal, dice qué es. Si la
   carpeta nueva no aparece, reinicia `pnpm dev`.

## Datos

| Campo | Para qué sirve |
|---|---|
| `muestra` | `true`: avisa que es ejemplo, muestra el mensaje antes de enviarlo, deja pedir fuera de horario y se oculta de Google. |
| `plan` | `"perfil"`: hasta 150 platos, sin pedido. `"catalogo"`: hasta 300. `"negocio"`: sin límite. |
| `servicios` | `"mesa"`, `"domicilio"`, `"recoger"`. |
| `mesas` | Cantidad de mesas; genera un QR por cada una. |
| `domicilio` | `zonas` con su valor (0 = gratis), `minimo` y `tiempo`. |
| `reservas` | `maximo` de personas. Quítalo si no reciben reservas. |
| `propina` | Porcentaje sugerido en la mesa, de 0 a 10. Se pregunta siempre y nada viene marcado. |
| `impuestos` | Texto sobre los precios. Confirma si es impoconsumo o IVA. |
| `menuDelDia` | `id` del plato destacado arriba. |
| `platos[].grupos` | Preguntas del plato. `min: 1` obliga a elegir; `max` limita; `precio` suma. |
| `platos[].horario` | `{ dias: [1,2,3,4,5], abre: "12:00", cierra: "15:00" }` (0 = domingo). |
| `platos[].agotado` | «Agotado hoy». También hay `agotada` en cada opción. |
| `secciones[].sugerir` | Sus platos sin opciones se ofrecen en «¿Algo más?» antes de enviar el pedido. |
| `platos[].alcohol` | Márcalo en las bebidas con alcohol: no se sugieren. |
| `etiquetas` | `recomendado` («De la casa»), `nuevo`, `vegetariano`, `picante`. |
| `alergenos` | Solo lo que el restaurante pueda asegurar. |

## Antes de entregarlo

- `muestra: false`, número de WhatsApp, enlaces reales y `ubicacion` exacta.
- Publica la web **antes** de imprimir los QR: toman la dirección donde esté abierta la página.
- Imprime la carta física (es obligatoria) y revisa que coincida con la web después de cada cambio.
- Pon el aviso de propina también a la entrada del local.
- Si venden alcohol, conserva la advertencia en la sección de bebidas.
- Haz un pedido de prueba por cada servicio desde un celular.

## Límites

Los pedidos y las reservas llegan por WhatsApp y alguien debe confirmarlos. No cobra en línea, no envía comandas
a la cocina, no lleva inventario ni historial. Los cambios se hacen en `restaurante.ts` y se vuelve a publicar.

Las fotos de la muestra son de [Unsplash](https://unsplash.com/license); no las uses como si fueran platos de un
cliente.
