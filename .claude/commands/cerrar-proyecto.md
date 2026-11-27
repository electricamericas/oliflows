---
description: Reescribe el CLAUDE.md para que describa esta web (paso final de una migración o montaje)
---

Cierra el proyecto: el `CLAUDE.md` de la raíz todavía describe *el template de
agencia*. Reescríbelo para que describa **esta web concreta**.

Sigue la sección *Cerrar el proyecto* del `CLAUDE.md` actual y usa
`docs/CLAUDE.proyecto.md` como plantilla.

Antes de escribir, **averigua los datos del repo real** — no supongas nada:

1. `git log --oneline -20` y `git status` — qué se ha hecho en este proyecto.
2. `src/styles/brand.css` — paleta, tipografías, radios y de dónde salen.
3. `ls src/components/lumos/ src/components/blocks/` comparado con el template
   original — qué componentes son a medida de este proyecto.
4. `src/sanity/schemaTypes/` — bloques añadidos.
5. Las páginas existentes (Sanity o `src/pages/`) con sus slugs.
6. `import/` — si hubo migración, de qué web viene y su URL.
7. `.env.example` / `astro.config.mjs` — hosting e integraciones.
8. Busca las animaciones GSAP: `grep -rn "gsap" src/`.

Luego escribe el `CLAUDE.md` cubriendo el checklist completo de la sección
*Cerrar el proyecto*. Marca explícitamente lo que no hayas podido verificar en vez
de inventarlo, y dime al final qué datos te faltan para que te los dé.

$ARGUMENTS
