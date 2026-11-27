# 📥 Aquí va el export de Webflow

Pega **dentro de esta carpeta** el contenido del ZIP que descargas de Webflow
(*Site settings ▸ Export code ▸ Download ZIP*), descomprimido.

Debe quedar así:

```
import/
  <cliente>.webflow/         ← carpeta descomprimida del ZIP (el nombre da igual)
    index.html
    <otras>.html
    css/
      normalize.css
      webflow.css
      <cliente>.webflow.css  ← de aquí salen las variables de marca
    js/
      webflow.js             ← NO se usa (las interacciones se rehacen con GSAP)
    images/
    fonts/
  head-embed.css             ← ver punto 2
  cms/                       ← CSVs de las Collections, si el sitio usa CMS
```

## Importante antes de pegar

1. **Descomprime el ZIP.** No dejes el `.zip` aquí: deja la carpeta.
2. **Guarda también el `<head>` de la página publicada.** Webflow inyecta CSS
   embebido (sizing de iconos, etc.) que **no está** en el `.webflow.css`. Si no
   lo tienes, los iconos salen gigantes. Pégalo en `import/head-embed.css`.
   → En el navegador, sobre la web publicada: clic derecho ▸ *Ver código fuente*,
     y copia lo que haya dentro de las etiquetas `<style>` del `<head>`.
3. Si el sitio usa **CMS Collections**, exporta también los CSV
   (*Collection ▸ Export*) y déjalos en `import/cms/`.

## Qué pasa después

Cuando el export esté aquí, dile a Claude Code:

> "Ya está el export en `import/`. Migra la web a Astro (Modo B, fidelidad 1:1)."

Y seguirá el flujo del `CLAUDE.md` (Modo B):

1. extraer el design system del CSS del export → remapear `src/styles/brand.css`
2. inventariar las secciones de cada página
3. reproducirlas con `Section` + bloques + componentes Lumos
4. rehacer las interacciones con GSAP
5. `npm run shots` y comparar 1:1 contra el original
6. volcar el contenido a Sanity
7. **reescribir el `CLAUDE.md`** describiendo la web migrada (*Cerrar el proyecto*)

Si tomas decisiones de mapeo que convenga recordar (por qué una sección se
resolvió de una forma, qué no se pudo replicar tal cual), déjalas en
`import/notas.md`. Al cerrar el proyecto se resumen en el `CLAUDE.md`.

> Esta carpeta es material de origen: **no** se despliega, ni forma parte del build
> de Astro, ni viaja al siguiente proyecto cuando duplicas el template.
