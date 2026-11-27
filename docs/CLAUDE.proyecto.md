# Instrucciones para la IA — plantilla del proyecto ya montado

> **Cómo se usa:** cuando termines la migración (Modo B) o el montaje inicial
> (Modo A), copia este fichero a la raíz **sustituyendo el CLAUDE.md de agencia**:
>
> ```bash
> cp docs/CLAUDE.proyecto.md CLAUDE.md
> ```
>
> Luego borra esta cabecera y rellena todos los `<…>` con lo que de verdad hay en
> el repo. Verifica cada dato antes de escribirlo: páginas desde Sanity,
> componentes desde `src/components/`, tokens desde `src/styles/brand.css`.
> Si una sección no aplica, bórrala — no la dejes con placeholders.

---

# CLAUDE.md — <NOMBRE DEL CLIENTE>

## Qué es esta web

<Una o dos frases: a qué se dedica el cliente y qué hace esta web por él.>

| | |
|---|---|
| **Cliente** | <Nombre> |
| **Producción** | <https://…> |
| **Original de Webflow** | <https://….webflow.io> · export en `import/` |
| **Estado** | <Migrada 1:1 el YYYY-MM-DD> / <En construcción> |
| **Stack** | Astro + Sanity + Lumos V2 (ver *Arquitectura*) |

**Fuera de alcance / pendiente:** <qué no se migró y por qué, o "nada">

## Cómo debes actuar

- **Cero hardcode.** Ningún componente hardcodea color, radio, tipografía o
  espaciado. Todo sale de las variables de Lumos (`--_theme---*`, `--swatch--*`,
  `--_spacing---*`, `--_typography---*`) y del markup con clases Lumos
  (`u-section`, `u-container`, `u-text-style-*`, `button_main_*`…). La marca de
  este cliente vive **solo** en `src/styles/brand.css`.
- **Verifica visualmente.** Tras cualquier cambio de layout: `npm run shots`,
  mira las capturas en `.shots/` y confirma `scroll-x=0` a 1440/1024/768/390.
  No des por bueno lo que no has visto renderizado.
- **Reutiliza antes de crear.** Mira `src/components/lumos/` y los componentes a
  medida de abajo antes de escribir uno nuevo.
- **Mantén este fichero vivo.** Si añades una página, un componente a medida o una
  integración, actualízalo en la misma sesión.

## Páginas

| Página | Slug | Contenido | Notas |
|---|---|---|---|
| <Home> | `home` | Sanity (`page`) | <secciones principales> |
| <…> | <`/slug`> | <Sanity / estática> | <…> |

## Marca — qué hay en `brand.css`

| Token | Valor | Viene de |
|---|---|---|
| <`--swatch--brand`> | <#RRGGBB> | <variable del Webflow original> |
| <Tipografía display> | <Familia, pesos> | <origen: Google Fonts / self-hosted en `public/fonts/`> |
| <Radios / spacing> | <…> | <…> |

<Si hubo que salirse de los tokens de Lumos en algún punto, dilo aquí y explica
por qué.>

## Componentes y bloques a medida

Creados para este proyecto (además de la librería `src/components/lumos/`):

| Componente / bloque | Fichero | Qué hace | Dónde se usa |
|---|---|---|---|
| <Nombre> | `src/components/…` | <una línea> | <sección / página> |

<Si además se añadió un bloque al page-builder, indica que está registrado en
`schemaTypes/index.ts`, `shared/blocks.ts` y `BlockRenderer.astro`.>

## Desviaciones de Lumos

<Cada punto donde el diseño original no encajaba en Lumos y cómo se resolvió
(CSS propio en el componente, variante nueva, override…). Si no hubo ninguna,
escribe "ninguna" — es información útil.>

## Animaciones

| Interacción del original | Cómo se rehizo | Dónde |
|---|---|---|
| <p.ej. fade-up al hacer scroll> | GSAP + ScrollTrigger | <fichero> |

El `webflow.js` del export **no se usa**.

## Integraciones y entorno

| | |
|---|---|
| **Hosting** | `DEPLOY_TARGET=<node\|netlify\|vercel>` |
| **Sanity** | projectId `<id>` · dataset `<production>` |
| **Formularios** | <`/api/form` → Sanity + Resend> / <no hay> |
| **Analítica** | <…> |
| **Dominios** | <…> |

Los secretos se leen con `await getEnv("CLAVE")` (`src/lib/env.ts`): en local desde
`.env`, en producción desde el panel del host. **Cloudflare no está soportado.**

## Contratos que NO se deben romper

- **Campos del formulario:** `/api/form` lee `name`, `email`, `subject` y `message`
  **en minúscula** como campos principales. Si los renombras, el envío se guarda
  pero esos cuatro quedan vacíos.
- **Draft mode:** los borradores solo se sirven con la cookie firmada
  `sanity-draft-auth` que emite `/api/draft-mode/enable`.
  `getDraftModeProps`/`isDraftMode` son **async**.
- **`min-width: 0`** en la cadena de los tabs (`global.css`): sin eso el track de
  botones desborda el viewport en móvil.
- **CSS embebido de Webflow** (`lumos/lumos-embed.css`): si lo quitas, los iconos
  salen enormes.
- <Añade aquí los contratos propios de este proyecto.>

## Trampas conocidas de este proyecto

<Lo que se rompió durante la migración y volvería a morder a quien toque esto.
Ejemplos: una fuente que necesita `font-display: swap`, un slider que solo
funciona con la variante `contained`, un breakpoint que el original tenía a un
ancho no estándar…>

## Qué NO tocar sin hablarlo con el cliente

<Textos legales, precios, formularios conectados a su CRM, el dominio…>

## Arquitectura (resumen)

- `output: "static"` + rutas de contenido con `prerender = false` para leer la
  cookie de draft (visual editing). Studio y assets, estáticos.
- El contenido vive en **Sanity**: el cliente edita en `/studio` con preview en
  vivo. Textos, imágenes y secciones **se cambian ahí, no en el código**.
- Nav y Footer: su *contenido* viene de Sanity (`siteSettings`); su *diseño*, de
  `src/components/lumos/Nav.astro` y `Footer.astro`.
- Las islas `.tsx` son lo único React y solo se cargan en draft mode.

## Comandos

```bash
npm run dev       # Astro + Studio embebido
npm run build     # build de producción
npm run check     # astro check (tipos) — debe dar 0 errores
npm run shots     # verificación visual (capturas + overflow)
```

Antes de dar por bueno cualquier cambio: `npm run check` y `npm run build` sin
errores, y `npm run shots` revisado si tocaste layout.
