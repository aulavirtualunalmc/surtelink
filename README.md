# SurteLink — landing de perfiles y catálogos digitales

Hecha con **Astro**, **React**, **Svelte**, **Tailwind CSS 4**, **Hugeicons**, **pnpm** y componentes de
**[React Bits](https://reactbits.dev)**.

## Usarla

```bash
pnpm install
pnpm dev       # http://localhost:4321  (guía de marca en /marca)
pnpm build     # sitio estático en dist/
pnpm preview
pnpm check     # revisa tipos
pnpm brand     # regenera el logo en public/brand/ y el favicon
```

Requiere Node 22.12 o superior. Se usa Astro 6 porque Astro 7 pide Node 22.23.4 o superior.

## Antes de publicar

| Qué | Dónde |
|---|---|
| **Conectar el formulario** (`formEndpoint` o `email`). Sin uno de los dos no envía nada | `src/config/site.ts` |
| Dominio real | `site` en `astro.config.mjs` y `demoDomain` en `src/config/site.ts` |
| Verificar que el nombre "SurteLink" esté libre (marca registrada, dominio y redes) | ver abajo |
| Planes, precios y condiciones | `src/data/pricing.ts` |
| Preguntas, pasos y rubros | `src/data/content.ts` (la respuesta de precios se actualiza aparte) |
| Negocios de ejemplo de la demo | `src/data/demo.ts` y `public/photos/` |
| Páginas de tiendas (demo de ropa en `/tienda/luna-moda/`) | `src/tiendas/` · [guía](docs/plantilla-ropa.md) |
| Cartas de restaurantes (demo en `/restaurante/brasa-y-pan/`) | `src/restaurantes/` · [guía](docs/plantilla-restaurante.md) · [mercado](docs/mercado-restaurantes.md) |
| Política de privacidad y datos de contacto del responsable | falta crearla |

## Que el formulario te llegue al correo

Este proyecto ya está conectado a Web3Forms. Sin conectar nada, el botón abre el correo de quien lo llena: sirve para probar, no para vender. Para recibirlo en
tu bandeja, elige un servicio y pega sus datos en `src/config/site.ts`:

```ts
contact: {
  formEndpoint: "https://api.web3forms.com/submit", // la dirección que te da el servicio
  campos: { access_key: "TU-CLAVE" },               // lo que ese servicio pida (puede quedar vacío)
  email: "tu@correo.com",                           // alternativa si no usas servicio
},
```

| Servicio | Gratis | Para quién |
|---|---|---|
| [Web3Forms](https://web3forms.com/pricing) | 250 envíos al mes | El más simple: pides una clave con tu correo y listo |
| [Formspree](https://help.formspree.io/articles/account-management/account-limits) | 50 al mes | Muy conocido; poco margen gratis |
| [EmailJS](https://toolradar.com/tools/emailjs/pricing) | 200 al mes | Plantilla de correo propia, sin servidor |
| Google Apps Script | Cuota de Google (revisar) | Guarda cada solicitud en una hoja de cálculo y te avisa por correo; requiere montarlo |
| [Resend](https://resend.com/docs/knowledge-base/resend-sending-limits) con función en el servidor | 100 al día, 3.000 al mes | Máximo control (y respuesta automática al cliente); requiere programar y verificar un dominio |

Las cifras vienen de las páginas de cada servicio y de reseñas; confírmalas antes de elegir. El formulario ya
incluye un campo trampa contra correo basura y manda `email` y `subject` para que puedas usar «Responder».

**Revisa los textos.** Las funciones y condiciones (pedido al chat, QR, dominio propio, cambios posteriores)
son una propuesta: deja solo lo que vayas a ofrecer.

**Nombre.** Para cambiarlo, edita `name` en `src/brand/brand.json`, ejecuta `pnpm brand`, actualiza la ruta del
logo en `scripts/share-image.html` y vuelve a capturar `public/og.png`. "SurteLink" no ha pasado una búsqueda legal
de marcas.

## Marca

| Token | Color |
|---|---|
| Noche (fondo) | `#0C0F16` |
| Azul oscuro | `#163C9C` |
| Azul | `#3D7BFF` |
| Azul claro | `#9DC1FF` |
| Blanco azulado | `#F3F6FF` |

Tipografía: Inter. Títulos en peso 500 con interletraje de -0.055em.

## Estructura

```
src/
  pages/                 index y marca
  components/*.astro     secciones estáticas
  components/react/      demo de la portada, cuadrícula de soluciones, mosaico y formulario
  components/svelte/     la historia de la conversación (canvas, avanza con el scroll)
  components/vendor/     componentes de React Bits (ver su licencia)
  scripts/page.ts        menú, aparición al hacer scroll, tarjetas apiladas, logo animado
  styles/global.css      tema de Tailwind y estilos
public/
  brand/  logos/  photos/
```

## Créditos y licencias

- **React Bits** (LaserFlow, LogoLoop, SpotlightCard, DriftWall): MIT + Commons Clause. Uso permitido en la
  web, sin revender ni redistribuir los componentes.
- **Fotos** de [Unsplash](https://unsplash.com/license), uso comercial permitido. Son de ejemplo: cámbialas por
  fotos de tus clientes cuando las tengas.
- **Logos** de WhatsApp, Google Drive, Google Maps, Instagram, Facebook y TikTok: marcas de sus dueños,
  tomados de [svgl.app](https://svgl.app) y Wikimedia Commons (Drive, versión 2026). Úsalos solo para
  referirte a esos servicios y revisa sus guías de marca.
- El diseño sigue patrones de openbot.run. El código y los textos son propios; de su repositorio (licencia no
  comercial) no se copió código, logo ni personajes.
