# CLAUDE.md — Manual del template Astro + Sanity + Lumos

## Qué es este repositorio

Un **starter de agencia** para construir webs de cliente en **Astro**, con el
contenido en **Sanity** (editable con preview en vivo) y el design system en
**Lumos V2** (el framework de Webflow de Timothy Ricks, portado a Astro). Se
**clona/duplica una vez por cliente**.

Sirve para dos cosas:

1. **Empezar un proyecto de cero** usando Lumos como sistema de diseño.
2. **Migrar una web existente de Webflow** reproduciéndola **1:1** en Astro.

**No es** un page-builder drag-and-drop en canvas. El cliente edita en el
formulario del Studio de Sanity y ve el preview en vivo (Presentation).

## Cómo debes actuar (a Claude Code)

- **Regla de oro nº1 — cero hardcode.** Ningún componente hardcodea color, radio,
  tipografía o espaciado. Todo sale de las variables de Lumos (`--_theme---*`,
  `--swatch--*`, `--_spacing---*`, `--_typography---*`) y del markup con clases
  Lumos (`u-section`, `u-container`, `u-text-style-*`, `button_main_*`…).
- **Regla de oro nº2 — fidelidad en migraciones.** Si entra un export de Webflow,
  la web resultante en Astro **debe verse EXACTAMENTE igual** que el original
  (layout, tipografías, colores, espaciados, breakpoints, animaciones). No es
  "inspirado en"; es 1:1.
- **Regla de oro nº3 — verifica siempre visualmente.** Tras montar/migrar, corre
  `npm run shots` y compara las capturas contra el original. Confirma **cero
  overflow horizontal** a todos los anchos. No des por bueno lo que no has visto
  renderizado. (Detalle en la sección *Verificación*.)
- **Regla de oro nº4 — al terminar, reescribe este CLAUDE.md.** Cuando cierres una
  migración o el montaje inicial de un proyecto, este fichero deja de describir *el
  template* y pasa a describir **esta web concreta**: qué es, qué páginas y
  secciones tiene, qué se creó a medida y qué decisiones se tomaron. Es el paso
  final obligatorio de los dos modos — ver *Cerrar el proyecto*. Hazlo sin que te
  lo pidan.
- Trabaja por componentes. Reutiliza los de `src/components/lumos/` antes de crear
  nada nuevo.

---

## Los dos modos de trabajo

### Modo A — Proyecto nuevo desde cero (Lumos nativo)

1. Crea el proyecto: `nuevo-cliente "Nombre"` (ver *Crear un proyecto nuevo de cliente*).
2. Remapea `src/styles/brand.css` con la marca del cliente (colores, fuente).
3. Compón las páginas en Sanity con las secciones y bloques existentes.
4. Si falta un patrón, créalo como bloque nuevo o componente Lumos.
5. `npm run shots` para revisar.
6. **Cierra el proyecto:** reescribe este `CLAUDE.md` describiendo la web que
   acabas de montar (ver *Cerrar el proyecto*).

### Modo B — Migrar una web de Webflow (fidelidad 1:1)

Cuando el usuario deja un export de Webflow (carpeta `*.webflow/` en la raíz o en
`import/`):

1. **Extrae el design system del export.** En su `css/`:
   - Variables `:root` (colores, spacing, tipografía, radios, breakpoints).
   - Si la web está hecha **con Lumos** (busca clases `u-*`, `--_theme---*`,
     `--swatch--*`): es casi drop-in — los componentes de este template ya
     coinciden. Trae solo los valores de marca a `brand.css`.
   - Si **no es Lumos** (Client-First u otro): traduce sus variables a los tokens
     de Lumos en `brand.css`, y donde el diseño no encaje en Lumos, replica su CSS
     tal cual en un `<style>` del componente.
2. **Remapea `src/styles/brand.css`** con esos valores.
3. **Inventaría las secciones** de cada página del export (hero, features, pricing,
   testimonios, CTA, footer…). Para cada una: ¿se compone con los bloques/
   componentes existentes? Úsalos. ¿Es un patrón nuevo? Créalo.
4. **Reproduce cada sección** con las primitivas (`Section`) + bloques + componentes
   Lumos, respetando el markup y los breakpoints del original.
5. **Anima** con GSAP lo que el original tenga (las Webflow Interactions ≈ GSAP;
   ver skills `gsap-*`). El `webflow.js` NO se usa.
6. **VERIFICA (obligatorio):** `npm run shots`, abre `.shots/` y compáralo lado a
   lado con el HTML exportado del Webflow (`open <export>/index.html`). Ajusta
   hasta que sea idéntico. Confirma `scroll-x=0` a 1440/1024/768/390.
7. **Vuelca el contenido en Sanity** (o amplía `sanity/seed.ndjson`).
8. **CIERRA EL PROYECTO (obligatorio):** reescribe este `CLAUDE.md` para que
   describa la web migrada en vez del template (ver *Cerrar el proyecto*). Una
   migración sin este paso **no está terminada**.

> **Fidelidad ≠ copiar el HTML de Webflow tal cual.** Reproduces el *resultado
> visual* con la arquitectura limpia de este template (Astro + Lumos + Sanity),
> no el markup basura con `data-w-id` e IX2. El look es idéntico; el código, mejor.

---

## Cerrar el proyecto — reescribir este CLAUDE.md

**Cuándo:** en cuanto la migración (Modo B) o el montaje inicial (Modo A) esté
verificado — `npm run check` en 0 errores, `npm run shots` comparado, `scroll-x=0`.
No esperes a que te lo pidan: forma parte de terminar el trabajo.

**Por qué:** el CLAUDE.md que estás leyendo describe *el template de agencia*.
Una vez hay una web real encima, esa descripción es engañosa: la próxima sesión
(tuya, de un compañero o de la IA del cliente) necesita saber **qué web es esta**,
qué se creó a medida y por qué, no cómo se clona un starter.

**Cómo:**

1. Copia la plantilla: `cp docs/CLAUDE.proyecto.md CLAUDE.md`.
2. Rellena **todos** los `<…>` con lo que de verdad hay en el repo. Nada de
   suposiciones: la lista de páginas sale de Sanity, la de componentes a medida
   sale de `git status` / `src/components/`, los tokens salen de `brand.css`.
3. Conserva del CLAUDE.md original solo lo que sigue siendo cierto y útil aquí:
   las reglas de oro 1 y 3, los *Contratos que NO se deben romper*, y los comandos.
   La plantilla ya los trae.
4. Deja `docs/` intacto (RUNBOOK, ONBOARDING, CLAUDE.cliente) — son material de
   agencia y se siguen usando.

**Qué debe contar el CLAUDE.md resultante** (checklist — si falta uno, no está
cerrado):

- [ ] **Qué es esta web:** cliente, a qué se dedica, URL de producción y del
      original de Webflow (si vino de una migración).
- [ ] **Estado:** migrada / en construcción, fecha, y qué quedó fuera del alcance.
- [ ] **Páginas** que existen, con su slug y de dónde sale su contenido.
- [ ] **Marca:** qué se remapeó en `brand.css` (paleta, tipografías, radios) y de
      qué variables del original vienen.
- [ ] **Componentes y bloques a medida** creados para este proyecto, con una línea
      de qué hace cada uno y en qué sección se usa.
- [ ] **Desviaciones de Lumos:** cualquier sitio donde hubo que salirse del sistema
      para lograr la fidelidad 1:1, y por qué.
- [ ] **Animaciones:** qué interacciones del Webflow original se rehicieron con
      GSAP y dónde viven.
- [ ] **Integraciones y entorno:** hosting (`DEPLOY_TARGET`), Sanity projectId,
      formularios, analítica, dominios.
- [ ] **Trampas conocidas:** lo que rompiste y arreglaste durante la migración y
      volvería a morder a quien toque esto (además de los *Contratos* generales).
- [ ] **Qué NO tocar** sin hablarlo con el cliente.

> Si el proyecto se **entrega al cliente** para que lo mantenga su propia IA, ese
> es un fichero distinto: `docs/CLAUDE.cliente.md` (guardarraíles para alguien no
> programador). Uno no sustituye al otro — en la entrega, el CLAUDE.md de proyecto
> se mueve a `docs/PROYECTO.md` y el del cliente ocupa la raíz:
>
> ```bash
> git mv CLAUDE.md docs/PROYECTO.md
> cp docs/CLAUDE.cliente.md CLAUDE.md   # y rellena los <…>
> ```
>
> Ver *Fase 6* del RUNBOOK.

---

## Mapa del repo

```
.github/workflows/ci.yml     CI: astro check + build en cada PR (exígelo en branch protection)
astro.config.mjs             @sanity/astro + adapter según DEPLOY_TARGET + sitemap (si PUBLIC_SITE_URL)
public/robots.txt            Bloquea /studio y /api; descomenta la línea Sitemap por cliente
import/                      Aquí se pega el export de Webflow a migrar (ver import/README.md)
.env.example                 Todas las variables (hosting, Sanity, Resend) → copiar a .env
sanity.config.ts / .cli.ts   Config del Studio (schemas + structure + presentation)
scripts/nuevo-cliente.sh     Crear un proyecto de cliente de una vez  ← nuevo-cliente <nombre>
scripts/new-project.mjs      Duplicar el template en local (plan B)    ← npm run new
scripts/shots.mjs            Verificación visual (capturas + overflow)  ← npm run shots
docs/RUNBOOK.md              Montar un proyecto de cliente de cero a publicado
docs/ONBOARDING-CLIENTE.md   Checklist que se envía al cliente (crear sus cuentas)
docs/CLAUDE.cliente.md       CLAUDE.md que se entrega al cliente (guardarraíles de su IA)
docs/CLAUDE.proyecto.md     Plantilla del CLAUDE.md de un proyecto ya migrado ← paso final

src/styles/
  lumos/normalize.css        Reset de Webflow
  lumos/webflow-base.css     Clases base w-* (layout, embed, richtext)
  lumos/lumos.css            El sistema Lumos V2 (variables + clases u-*)
  lumos/lumos-embed.css      CSS "custom" que Webflow inyecta en <head> (sizing de
                             iconos, etc.). CRÍTICO: sin esto los iconos salen enormes.
  brand.css                  ← EL FICHERO QUE SE REMAPEA POR CLIENTE (marca sobre Lumos)
  global.css                 Cadena de @import + glue (overflow-x clip, form/tabs móvil)

src/sanity/
  schemaTypes/
    documents/page.ts        Página: title, slug, sections[], SEO
    documents/siteSettings.ts Nav (link/dropdown/mega), botones, footer (grupos/social)
    documents/submission.ts  Envíos de formulario (read-only; los escribe /api/form)
    objects/section.ts       Sección: theme, container, padding, gap, align, bg
    objects/link.ts          Objeto link
    blocks/*.ts              eyebrow, heading, paragraph, richText, button, buttonGroup,
                             imageBlock, card, grid, accordion, tabs, slider, formBlock
    shared/blocks.ts         Qué bloques caben en section / card / grid
  lib/                       client, load-query (draft), draft-mode, queries, image, types

src/components/
  Section.astro              Primitiva: u-section › u-container (lee opciones de Sanity)
  PageBuilder.astro          Recorre page.sections
  BlockRenderer.astro        Despacha _type → componente de bloque
  blocks/*.astro             Wrappers que mapean datos Sanity → componente Lumos
  lumos/                     ← LIBRERÍA DE COMPONENTES (ver abajo)
  SanityVisualEditing.tsx /  Islas React SOLO para visual editing (draft mode)
    DisableDraftMode.tsx

src/layouts/BaseLayout.astro Head + <Nav> + slot + <Footer> + visual editing
src/pages/
  [...slug].astro            Páginas por slug (home = "home")
  404.astro                  404 con diseño Lumos (se alcanza vía Astro.rewrite)
  styleguide.astro           Demo estática del sistema (sin Sanity) → /styleguide
  api/draft-mode/            enable / disable draft (cookies)
  api/form.ts                Formularios: guarda en Sanity + email aviso/auto-respuesta
src/lib/env.ts               await getEnv(KEY) — secretos, sea cual sea el host
```

## Librería de componentes Lumos (`src/components/lumos/`)

Portados 1:1 del starter Lumos V2 (clases y variantes `w-variant` intactas,
`webflow.js` eliminado, interacciones con GSAP). Todos aceptan props tipadas y
renderizan con valores por defecto si no les pasas nada.

| Componente | Notas | Bloque Sanity |
|---|---|---|
| `Button` / `ButtonArrow` / `Clickable` | variantes primary/secondary/link | ✅ button |
| `Card` | card_primary (default/stacked/cover), opción clicable | ✅ card |
| `Nav` (+`NavMenu`, `nav.types.ts`) | desktop/móvil/dropdown/mega, search, GSAP | ← siteSettings |
| `Footer` | grupos, social (por `platform`), bottom bar | ← siteSettings |
| `Form` | inputs/select/range/checkbox/success | ✅ formBlock |
| `Accordion` / `Tabs` / `Slider` | interactivos, GSAP, multi-instancia | ✅ accordion/tabs/slider |

> El **Slider** por defecto usa la variante `contained` (recorta el track, sin
> overflow). `crop-left` (peek a sangre) solo dentro de un contenedor con recorte
> a viewport.

---

## Flexibilidad — cómo cambiar cosas

**Sí, el template es flexible.** Todo es componentes; cambiar el diseño de uno no
toca el resto.

- **Cambiar la NAV o el FOOTER (rediseño):** edita `src/components/lumos/Nav.astro`
  / `Footer.astro`. Su *contenido* (links, botones, columnas, social) ya viene de
  Sanity (`siteSettings`) vía `BaseLayout.astro`; su *aspecto* está en el propio
  componente. Si quieres una nav totalmente nueva, crea `MyNav.astro` en `lumos/`
  y cámbiala en `BaseLayout.astro` (una línea). El contenido sigue viniendo de Sanity.
- **Editar un componente existente:** toca su `.astro` en `lumos/`. Usa clases y
  variables Lumos (no hardcodees valores).
- **Añadir un bloque nuevo al page-builder:** ver *Añadir un bloque*.
- **Añadir un tema de color:** duplica un bloque `.u-theme-*` en el CSS y añade su
  opción al campo `theme` de `objects/section.ts`.
- **Cambiar toda la marca:** solo `src/styles/brand.css`.

## Añadir un bloque nuevo

1. `src/sanity/schemaTypes/blocks/<nombre>.ts` — `defineType({ type: "object" })`.
2. Regístralo en `schemaTypes/index.ts` **y** en `shared/blocks.ts`
   (`blockMembers()` / `cardMembers()` / `gridMembers()` según dónde deba insertarse).
3. `src/components/blocks/<Nombre>.astro` — mapea los datos de Sanity al componente
   Lumos (o renderiza markup Lumos directamente).
4. Regístralo en `src/components/BlockRenderer.astro` (`registry`).
5. (Opcional) añádelo al showcase de `src/pages/styleguide.astro`.

---

## Formularios

`src/components/lumos/Form.astro` postea a **`/api/form`**, que:

1. guarda el envío en Sanity como `submission` (visible en Studio ▸ *Form
   submissions*) — requiere `SANITY_API_WRITE_TOKEN`;
2. manda un **aviso interno** (`FORM_NOTIFY_EMAIL`) y una **auto-respuesta** al
   remitente, vía Resend — requiere `RESEND_API_KEY` + `FORM_FROM_EMAIL`.

Cada paso degrada con elegancia: sin token no guarda, sin Resend no envía, pero
nunca rompe. Incluye honeypot antispam y funciona con y sin JS.

## Despliegue — hosting intercambiable

El adapter se elige con **`DEPLOY_TARGET`** en `.env` (ver `astro.config.mjs`):

| Valor | Para |
|---|---|
| `node` (por defecto) | VPS, Render, Fly, Docker + `npm run preview` en local |
| `netlify` | Netlify (su plan gratuito permite uso comercial) |
| `vercel` | Vercel |

Netlify y Vercel se autodetectan por sus variables de CI, así que normalmente no
hace falta ni ponerlo allí. Los secretos se leen con `await getEnv("CLAVE")`
(`src/lib/env.ts`): en local desde `.env`, en producción desde el panel del host.

> **Cloudflare NO está soportado a día de hoy.** El adapter `@astrojs/cloudflare`
> renderiza cualquier página como `[object Object]` (verificado en adapter
> 14.0.2/14.1.3/14.1.6 × astro 7.0.3/7.0.7/7.0.9; con node/netlify/vercel la misma
> página funciona). `src/lib/env.ts` deja el punto de enganche listo para
> reactivarlo cuando lo arreglen upstream.

Paso a paso completo en [`docs/RUNBOOK.md`](docs/RUNBOOK.md).

## Crear un proyecto nuevo de cliente

### La forma normal — un solo comando

```bash
nuevo-cliente "Nombre del Cliente"
```

Desde **cualquier carpeta**. Crea el repo privado en GitHub a partir del template
(`nachoapogeo/astro-lumos-template`), lo clona en `~/repos/<slug>`, instala
dependencias, prepara el `.env`, lanza `sanity init` y abre el editor.

| Opción | Para qué |
|---|---|
| `--owner <cuenta>` | crear el repo en la cuenta del **cliente**, no en la tuya |
| `--skip-sanity` | no lanzar `sanity init` (lo harás luego) |
| `--no-open` | no abrir el editor al terminar |

El nombre admite acentos y espacios: `"Panadería López"` → `panaderia-lopez`.

> Si el comando no existe (equipo nuevo), instálalo una vez:
> `cp scripts/nuevo-cliente.sh ~/.local/bin/nuevo-cliente && chmod +x ~/.local/bin/nuevo-cliente`

Después, dentro del proyecto: rellena el `.env` con el `projectId` y los tokens
(`npx sanity@latest tokens create "web-read" --role viewer --yes` y otro `editor`
para `web-write`), y `npm run dev`. Detalle completo en
[`docs/RUNBOOK.md`](docs/RUNBOOK.md).

### Plan B — duplicar en local (sin GitHub)

```bash
npm run new -- ../cliente-acme --name acme-web
cd ../cliente-acme && npm install
```

Copia ~0,5 MB: sin `node_modules`, `dist`, `.shots`, ningún `.env*` con secretos
del cliente anterior ni su export de Webflow; renombra el `package.json`.

> **No copies la carpeta con Finder:** arrastrarías ~700 MB de `node_modules` y
> los secretos del cliente anterior.

## Contratos que NO se deben romper

- **Campos del formulario:** `/api/form` lee `name`, `email`, `subject` y `message`
  **en minúscula** como campos principales. Si los renombras, el envío se guarda
  pero esos cuatro quedan vacíos. Cualquier campo extra se guarda igual.
- **Draft mode:** los borradores solo se sirven con la cookie firmada `sanity-draft-auth`
  que emite `/api/draft-mode/enable`. No basta la cookie de perspectiva (es
  legible por el navegador a propósito). `getDraftModeProps`/`isDraftMode` son
  **async**.
- **`min-width: 0`** en la cadena de los tabs (`global.css`): sin eso el track de
  botones estira a sus ancestros y desborda el viewport en móvil.

## CI y protección de rama

`.github/workflows/ci.yml` corre `npm run check` + `npm run build` en cada PR.
Al crear el repo del cliente, **exígelo**: GitHub ▸ Settings ▸ Branches ▸ proteger
`main` ▸ *Require status checks to pass* ▸ marcar "Types & build". Así ni el
cliente ni su IA pueden publicar algo que no compila.

## Verificación visual (`npm run shots`)

Con el sitio corriendo (`npm run dev` o `npm run preview`):

```bash
npm run shots                          # /styleguide → .shots/ + reporte overflow
node scripts/shots.mjs http://localhost:4321/        # otra URL
node scripts/shots.mjs <url> ".mi_seccion,.otra"     # capturas de selectores extra
```

Genera capturas full-page (desktop + móvil) y por componente en `.shots/`, y un
reporte de overflow horizontal a 1440/1024/768/390 (debe ser `x=0`). Úsalo para
comparar contra el Webflow original en cada migración. Usa el Chrome del sistema o
el Chromium de Playwright (o `CHROME_PATH=…`).

## Comandos

```bash
npm run dev       # Astro + Studio embebido (daemon; parar: astro dev stop)
npm run build     # build de producción
npm run check     # astro check (tipos) — debe dar 0 errores
npm run shots     # verificación visual
npm run typegen   # (opcional) genera sanity.types.ts desde los GROQ
npm run sanity:import   # carga la demo
```

## Notas de arquitectura

- `output: "static"` + rutas de contenido con `prerender = false`: se renderizan
  on-demand para leer la cookie de draft (visual editing). Studio y assets quedan
  estáticos. En producción, CDN delante (Vercel/Netlify/Node).
- Click-to-edit de texto: automático vía **stega** en draft mode; el `data-sanity`
  de la sección añade selección a nivel de contenedor.
- Las islas `.tsx` son lo ÚNICO React y solo se cargan en draft mode
  (`client:only="react"`). La web publicada no envía React.
- **CSS embebido de Webflow:** el sizing de iconos y varias reglas viven en un
  `<style>` que Webflow mete en el `<head>` (no en el `.webflow.css`). Está portado
  en `lumos/lumos-embed.css`. Si al migrar ves iconos gigantes, es que falta este
  tipo de CSS embebido — extráelo del `<head>` del export.
- **Overflow horizontal:** elementos full-bleed (p.ej. sliders con peek a sangre)
  pueden desbordar el body. `global.css` lleva `html { overflow-x: clip }` como red
  de seguridad; para sliders, usa la variante `contained`.
