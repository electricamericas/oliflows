# Astro + Sanity + Lumos — template de agencia

Starter para construir webs de cliente en **Astro** con el contenido en
**Sanity** y el design system en **Lumos V2** (el framework de Webflow de
Timothy Ricks, portado a Astro). Sirve tanto para **proyectos nuevos** como para
**migrar una web de Webflow reproduciéndola 1:1**.

Incluye **Visual Editing** (preview en vivo + click-to-edit) con el Studio
embebido en `/studio`.

## Stack

- **Astro 7** — output estático con rutas on-demand para el preview
- **Sanity 6** — Studio embebido, `@sanity/astro`, Visual Editing
- **Lumos V2** — variables (`--_theme---*`, `--swatch--*`) + clases `u-*`, temas
  por `.u-theme-light/dark/brand`
- **GSAP** — interacciones (nav, accordion, tabs, slider)
- **React** solo como islas para el overlay de Visual Editing (la web publicada
  no envía React)

## Empezar un proyecto de cliente

Un solo comando (ver [`docs/RUNBOOK.md`](./docs/RUNBOOK.md) para el detalle):

```bash
nuevo-cliente "Nombre del Cliente"
```

Crea el repo privado desde el template, lo clona en `~/repos`, instala
dependencias, prepara el `.env`, lanza `sanity init` y abre el editor.

O a mano:

```bash
npm install
cp .env.example .env      # projectId, dataset y tokens
npm run dev
```

- Web: http://localhost:4321
- Studio: http://localhost:4321/studio
- Styleguide (sin Sanity): http://localhost:4321/styleguide

## Modelo de contenido

```
page
 └─ sections[]        (theme · container · padding · gap · align · background)
     └─ content[]     eyebrow · heading · paragraph · richText · button ·
                      buttonGroup · image · card · grid · accordion ·
                      tabs · slider
```

Cada bloque se renderiza con un componente `.astro` que emite clases Lumos.
Añadir un bloque = schema + registro en `schemaTypes/index.ts` y
`shared/blocks.ts` + componente + registro en `BlockRenderer.astro`
(paso a paso en [`CLAUDE.md`](./CLAUDE.md)).

El nav y el footer se editan desde Sanity (`Site settings`), incluidos
dropdowns, mega-menús, botones, columnas del footer y redes sociales.

## Adaptar la marca

Todo el aspecto sale de las variables de Lumos. Para un cliente nuevo se remapea
**un solo fichero**: [`src/styles/brand.css`](./src/styles/brand.css) (color de
marca, tipografía, radios). No se hardcodean valores en los componentes.

## Migrar una web de Webflow

1. Exporta el código en Webflow y déjalo en [`import/`](./import).
2. Remapea `src/styles/brand.css` con sus variables.
3. Reproduce las secciones con los bloques y componentes existentes.
4. Verifica con `npm run shots` comparando contra el original.

El flujo completo (y las reglas de fidelidad 1:1) está en [`CLAUDE.md`](./CLAUDE.md).

## Formularios

`Form.astro` postea a `/api/form`, que guarda el envío en Sanity (visible en
Studio ▸ *Form submissions*) y envía un aviso interno + auto-respuesta vía
Resend. Cada paso degrada con elegancia si no está configurado.

## Comandos

```bash
npm run dev       # Astro + Studio embebido
npm run build     # build de producción
npm run check     # astro check (tipos)
npm run shots     # verificación visual (capturas + overflow horizontal)
npm run new       # duplicar el template en local
npm run sanity:import   # cargar el contenido demo
npm run sanity:deploy   # publicar el Studio en sanity.studio (opcional)
```

## Despliegue

El hosting se elige con `DEPLOY_TARGET` en `.env`: `node` (por defecto),
`netlify` o `vercel`. Netlify y Vercel se autodetectan en su CI. Las páginas de
contenido usan `prerender = false` para poder leer la cookie de draft.

> Cloudflare no está soportado hoy: su adapter renderiza cualquier página como
> `[object Object]`. Detalle en [`CLAUDE.md`](./CLAUDE.md).

## Documentación

| Fichero | Para qué |
|---|---|
| [`CLAUDE.md`](./CLAUDE.md) | Manual del template (cómo trabajar aquí, migraciones, componentes) |
| [`docs/RUNBOOK.md`](./docs/RUNBOOK.md) | Montar un proyecto de cliente de cero a publicado |
| [`docs/ONBOARDING-CLIENTE.md`](./docs/ONBOARDING-CLIENTE.md) | Checklist de cuentas que se envía al cliente |
| [`docs/CLAUDE.cliente.md`](./docs/CLAUDE.cliente.md) | El `CLAUDE.md` que se entrega al cliente |
