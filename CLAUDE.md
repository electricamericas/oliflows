# CLAUDE.md — Oliflows

## Qué es esta web

Portfolio de **Oliver Umpierre (Oli.flows)**, filmmaker y productor creativo
(documentales, fotografía, livestreams). Muestra su reel, servicios, 17 proyectos
(case studies), su perfil y el contacto.

| | |
|---|---|
| **Cliente** | Oliflows (Oliver Umpierre) |
| **Producción** | https://www.oliflows.com. Hasta que Oli cambie el DNS en GoDaddy la sigue sirviendo Webflow; después, GitHub Pages (ver `INSTRUCCIONES.md`) |
| **Original de Webflow** | https://www.oliflows.com · export en `import/oliflows.webflow/` · capturas en `import/reference/` |
| **Estado** | Migrada 1:1 el 2026-11-27 (layout, contenido, animaciones). Lista para GitHub Pages el 2026-12-18 (build estático + workflow). Falta el paso del cliente: crear el repo en su GitHub, activar Pages y cambiar el DNS (`INSTRUCCIONES.md`). **Sanity no está conectado.** |
| **Stack** | Astro 7 + CSS original de Webflow + GSAP + lottie-web. Sanity/Lumos del template presentes pero sin usar en las páginas del sitio. |

**Pendiente / fuera de alcance:**
- **Publicar:** lo hace Oli con sus cuentas, siguiendo `INSTRUCCIONES.md`: repo
  público en su GitHub, Settings → Pages → Source "GitHub Actions", dominio
  `www.oliflows.com` y DNS en GoDaddy. Después, dar de baja Webflow.
- **Sanity:** el contenido vive en `src/data/` (JSON/TS). Con GitHub Pages no hay
  servidor, así que no hay Visual Editing, draft mode ni `/api/form`. Si se
  conecta, sería solo lectura en build (y un rebuild por webhook) con el Studio
  aparte (`npx sanity deploy`).
- **Vídeos de cabecera de los proyectos:** los 17 apuntan a enlaces de Dropbox
  (`?raw=1`), igual que en Webflow. 5 son `.mov`. **Los de `north-windsurfing` y
  `holistic-sailing-ibiza` están borrados en Dropbox** ("File Deleted", comprobado
  el 2026-12-18; también rotos en Webflow): el hero muestra solo el póster. Para
  rehospedarlos: `public/videos/projects/<slug>.mp4` + `heroVideo.localPath`, que la
  página usa antes que `url`.
- La sección "Landscapes" del About estaba oculta (`d-none`) en el original y no se
  migró; sus datos están en `src/data/landscapes.json`.
- `style-guide.html`, `video.html` y `detail_landscapes.html` del export eran
  páginas de trabajo de Webflow sin enlazar: no se migraron.

## Cómo debes actuar

- **Fidelidad al original.** Esta web NO es Lumos: usa las clases propias del
  Webflow (`.section`, `.container`, `.row`, `.col-lg-*`, `.btn`…) y su CSS portado
  tal cual. No "limpies" a Lumos sin que te lo pidan: cambiaría el diseño.
- **Cero hardcode nuevo.** Colores y fuentes salen de las variables del `:root` de
  `src/styles/oliflows/oliflows.webflow.css` (`--base-font`, `--background`,
  `--primary-accent`, `--skyblue`). Ajustes nuevos van en `embed.css`, sin
  tocar el CSS exportado.
- **Verifica visualmente.** Tras cambiar layout: `node scripts/shots.mjs <url>` y
  compara con `import/reference/`. Confirma `scroll-x=0` a 1440/1024/768/390.
- **Mantén este fichero vivo.**

## Páginas

| Página | Ruta | Fichero | Contenido |
|---|---|---|---|
| Home | `/` | `src/pages/index.astro` | Hero con vídeo + reel (lightbox) · Services rotatorio · Works (17 proyectos de `projects.json`) · "Challenges spark my energy" · Clients (slider con vídeos) · footer |
| About | `/about` | `src/pages/about.astro` | Hero texto + foto · cita · tabs Sports/Wedding/Nature/Backstage con slider · partners |
| Contact | `/contact` | `src/pages/contact.astro` | Máscara ondulada con datos de contacto (sin footer, como el original) |
| Proyecto | `/projects/<slug>` | `src/pages/projects/[slug].astro` | 17 rutas estáticas desde `src/data/projects.json`: hero vídeo · Where/About/Role · galería con parallax · siguiente proyecto |
| 404 | cualquier otra | `src/pages/404.astro` | Nueva (el original usaba la genérica de Webflow): `OliLayout` + clases del sitio, `noindex`. GitHub Pages sirve `404.html` |

**Rutas del template desactivadas.** Astro no publica los ficheros de `src/pages`
que empiezan por `_`. Estos necesitan servidor, o no son parte de la web, y por
eso están renombrados: `_[...slug].astro` (page builder de Sanity), `_api/`
(`/api/form`, draft mode), `_404.sanity.astro` (404 del template) y
`_styleguide.astro` (demo Lumos). Para recuperarlos hay que quitar el `_` **y**
pasar a un `DEPLOY_TARGET` con servidor (`node`/`netlify`/`vercel`); con `static`,
el build falla si hay rutas `prerender = false`.

## Marca

| Token | Valor | Origen |
|---|---|---|
| `--base-font` | `#0c1a27` | `:root` del Webflow |
| `--background` | `white` (+ textura `/images/noise.png` en `.body`) | Webflow |
| `--primary-accent` | `#00e7b0` | Webflow |
| `--skyblue` | `#00b1ff` | Webflow |
| Títulos | Varela Round 400 | Google Fonts |
| Texto | Lato 100–900 | Google Fonts |
| Otras | Ubuntu, Open Sans (uso puntual) | Google Fonts |

`src/styles/brand.css` (Lumos) no afecta a las páginas del sitio.

## Arquitectura y componentes a medida

| Fichero | Qué hace |
|---|---|
| `src/layouts/OliLayout.astro` | Layout del sitio: head/SEO, Google Fonts, GA (`G-BWBR9YPSED`, solo en build), `clipPath #mask` (prop `maskPath`), lightbox, carga el JS |
| `src/components/oliflows/Nav.astro` | Logo + icono-ola Lottie + menú a pantalla completa |
| `src/components/oliflows/SideBar.astro` | Redes fijas a la derecha |
| `src/components/oliflows/Footer.astro` | Footer con ola Lottie ligada al scroll |
| `src/data/site.ts` | Datos globales (redes, teléfono, email, nav) + tipo `Project` |
| `src/data/projects.json` | Colección "projects" extraída de la web publicada (orden = orden en Home) |
| `scripts/optimize-images.mjs` | Junto a cada foto de `public/cms/**` crea `<foto>.w800/.w1600/.w2400.jpg` (solo los anchos menores que el original; aplica la orientación EXIF y convierte a sRGB) y escribe `src/data/cms-images.json`. Corre en `prebuild` y salta lo que ya existe. Los originales no se tocan |
| `src/lib/responsive.ts` | `responsive(localPath)` → `{src, srcset}` y `sized(localPath, w)` → una URL, a partir del manifiesto. Nunca sirve un original de más de 2400 px. Si una foto no está en el manifiesto, usa el original |
| `src/styles/oliflows/` | `normalize` + `webflow` + `oliflows.webflow` (export tal cual, rutas a `/images/`) + `embed.css` (CSS embebido del original + glue) + `interactions.css` (estados iniciales de animación) |
| `src/scripts/oliflows.ts` | Sustituto de webflow.js/IX2: GSAP, ScrollTrigger, Lottie, slider, tabs, lightbox, transición de página |

Assets: `public/images` (export, con sus `-p-500…` de Webflow), `public/videos`
(reel de la home y otros), `public/documents` (Lottie JSON) y
`public/cms/projects/<slug>/` (galerías: originales + versiones `.wNNN.jpg`). Las
miniaturas de la Home, la galería, el póster del hero y el `og:image` de los
proyectos usan las versiones reducidas.

## Animaciones (IX2 → GSAP, en `src/scripts/oliflows.ts`)

| Interacción del original | Rehecha como |
|---|---|
| Hero Home/Proyecto/About/Contact al cargar | Timelines GSAP desde estados de `interactions.css` |
| Services loop (Filmmaking/Photography/LiveStreams) | Timeline `repeat: -1` |
| Elements in (scroll) | ScrollTrigger `once` |
| Parallax de galería izq/der | ScrollTrigger `scrub` |
| Menú (ola Lottie + fondo + links) | GSAP + lottie-web (`goToAndStop`) |
| Ola del footer ligada al scroll (35–100 %) | ScrollTrigger global |
| Hover logo (blur) y redes | GSAP; el logo solo ≥992px, como el original |
| Slider About (entrada desde la izquierda) | Slider propio + GSAP |
| Transición entre páginas | Fade de `.main`, **0,5 s** (el original esperaba 1,5 s) |

Eliminado a propósito: auto-scroll forzado a los 2 s, bloqueo del scroll al cargar,
jQuery 1.4 y Finsweet (su slider no tenía elementos).

## Integraciones y entorno

| | |
|---|---|
| **Node** | ≥ 22 (`.nvmrc`; el CI lo lee de ahí). En el Mac de Oli el Node por defecto era 12 (`~/.nvm/versions/node/v22.23.5/bin`); en el de Nacho, `/opt/homebrew/bin/node` (23) |
| **Hosting** | **GitHub Pages.** `DEPLOY_TARGET=static` (por defecto; sin adapter, todo prerenderizado). `build.format: "file"` + `trailingSlash: "never"` generan `about.html`, que Pages sirve en `/about` sin redirección, con las mismas URLs que Webflow. `/about/` da 404, igual que antes |
| **Deploy** | `.github/workflows/deploy.yml`: en cada push a `main` (o a mano) hace `npm ci` → `check` → `build` → `upload-pages-artifact` → `deploy-pages`. `PUBLIC_SITE_URL` = `vars.PUBLIC_SITE_URL` o `https://www.oliflows.com`. `ci.yml` hace lo mismo sin publicar, solo en PRs. El dominio se configura en Settings → Pages: con Actions, un `CNAME` en el repo se ignora |
| **DNS (GoDaddy)** | A `@` → 185.199.108–111.153 · AAAA `@` → 2606:50c0:8000–8003::153 · CNAME `www` → `<usuario>.github.io` · TXT `_github-pages-challenge-<usuario>` (detalle en `INSTRUCCIONES.md`) |
| **Sanity** | sin crear (`PUBLIC_SANITY_PROJECT_ID="placeholder"`) |
| **Formularios** | no hay (el original tampoco) |
| **Analítica** | Google Analytics `G-BWBR9YPSED` |

## Trampas conocidas

- **La máscara de Contact es otra:** cada página puede definir su `clipPath`;
  Contact pasa su propio `maskPath` a `OliLayout`.
- **Estados iniciales en CSS, no inline:** si un elemento con `data-ix` no aparece,
  revisa que su animación exista en `oliflows.ts` (si no, se queda en `opacity: 0`).
- **`#w-node-…` del footer:** son IDs que el CSS de Webflow usa para colocar la
  rejilla. No los cambies.
- **Canónicos sin `.html`:** con `build.format: "file"`, `Astro.url.pathname` vale
  `/about.html`. `OliLayout` le quita `.html`/`index.html` antes de montar el
  canónico y el `og:url`. No lo quites.
- **Rutas absolutas `/…` en todo el sitio:** la web solo se ve bien en la raíz de
  un dominio. En `https://<usuario>.github.io/oliflows/` (antes de poner el dominio)
  sale sin estilos. Es esperado: no metas `base`.
- **`node_modules` que llega por WhatsApp/zip** trae la cuarentena de macOS, y los
  binarios nativos (rolldown, sharp) fallan con "Operation not permitted" o
  "Cannot find native binding". Solución: `npm ci`, no quitar la cuarentena.
- **Foto nueva en `public/cms` sin versiones:** no se rompe (se sirve el original),
  pero pesa. `npm run images` o cualquier `npm run build` las genera; súbelas al repo.
- **`npm run shots` en proyectos con vídeo de Dropbox** puede dar timeout
  (`networkidle` no llega por el streaming); el layout está bien.
- **Incoherencias del original mantenidas:** Contact usa `info@oliverumpierre.com`
  y el footer `info@oliflows.com`; © 2024. Los enlaces rotos del email del footer
  (`#` y `http://info@Oliflows.com`) se arreglaron a `mailto:`.

## Qué NO tocar sin hablarlo con el cliente

Textos de About, emails/teléfono de contacto, orden de proyectos y los vídeos.

## Comandos

```bash
npm run dev       # http://localhost:4321
npm run build     # prebuild: npm run images → dist/ estático
npm run check     # 0 errores
npm run images    # solo las versiones reducidas de public/cms
node scripts/shots.mjs http://localhost:4321/about   # capturas + overflow
```

## Contratos del template (solo si se vuelve a un hosting con servidor)

- `/api/form` lee `name`, `email`, `subject`, `message` en minúscula.
- Draft mode solo con la cookie firmada `sanity-draft-auth`; `getDraftModeProps`/`isDraftMode` son async.
- `docs/` (RUNBOOK, ONBOARDING, CLAUDE.cliente) es material de agencia: no borrar.
