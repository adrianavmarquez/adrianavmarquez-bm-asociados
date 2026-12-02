# BM & Asociados · sitio web

Sitio estático de BM & Asociados (Charlotte, NC y Lechería, VE). Producido por Sparked Reactions.

## Rutas

| Ruta | Fuente |
|---|---|
| `/` | `src/Sitio.dc.html` |
| `/tax-season/` | `src/Calendario.dc.html` |
| `/escritorio-juridico/` | `src/Escritorio.dc.html` |

## Cómo funciona

- `src/*.dc.html`: una página por archivo. Markup + CSS en `<helmet>` + lógica en el `<script type="text/x-dc">` del final (chips, glosario, calendario).
- `build/build.js`: convierte cada fuente en HTML estático dentro de `site/`, con el contenido ya renderizado y el runtime para la interacción.
- `build/rt.js`: runtime del navegador (render de plantilla, clicks, aparición al hacer scroll).
- `brand/`: logos SVG.

Netlify corre `node build/build.js` y publica `site/` (ver `netlify.toml`). No hay dependencias que instalar.

## Editar

- Copy y estructura: edita el `.dc.html` correspondiente en `src/`.
- Contacto Charlotte: WhatsApp `https://wa.me/19805352754`, teléfono 980-535-2754, correo info@escritoriobm.com.
- Contacto Lechería: +58 (414) 824.1640.
- Fechas fiscales de `/tax-season/`: array `F` al final de `src/Calendario.dc.html`.
- Glosario (ISLR, IVA, RIF...): array `traw` al final de `src/Sitio.dc.html`.

Para probar en local: `npm run build` y abrir `site/` con cualquier servidor estático (por ejemplo `npx serve site`).
