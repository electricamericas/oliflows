# Oliflows: cómo publicar la web nueva (GitHub Pages + GoDaddy)

Oli, la migración de Webflow está terminada. Este repositorio contiene la web
completa (Home, About, Contact y los 17 proyectos) y se publica sola en
**GitHub Pages** cada vez que se sube un cambio a la rama `main`.

Solo faltan los pasos que requieren **tus cuentas** (GitHub y GoDaddy). Llevan
unos 30 minutos, y después hay que esperar a que el cambio de DNS se propague.
Mientras tanto, la web de Webflow sigue funcionando, así que no habrá caída.

---

## Qué está hecho

- La web está migrada 1:1 desde Webflow: el diseño, los textos, las animaciones y los 17 proyectos.
- Las URLs no cambian (`/about`, `/contact`, `/projects/north-windsurfing`…), así que lo que Google ya tiene indexado sigue funcionando sin redirecciones.
- La web es estática: no necesita servidor y GitHub Pages la aloja gratis.
- Hay un despliegue automático ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)): en cada push a `main`, GitHub revisa el código, genera la web y la publica en 2 o 3 minutos.
- La web ya no depende de Webflow: todas las fotos están en el repositorio.
- Las fotos de los proyectos se sirven en tamaños reducidos de 800, 1600 y 2400 px, como hacía Webflow. Los originales se conservan.
- La web tiene sitemap, `robots.txt`, etiquetas para redes sociales y Google Analytics (`G-BWBR9YPSED`, el mismo de antes).
- Hay una página 404 con el diseño de la web.

---

## Paso 1: Subir el repositorio a GitHub

1. Entra en https://github.com/new con tu cuenta.
2. Crea el repositorio:
   - **Nombre:** `oliflows`.
   - **Visibilidad:** _Public_. Con una cuenta gratuita, GitHub Pages solo funciona en repositorios públicos; uno privado necesita GitHub Pro. No hay nada secreto en el código: el `.env` no se sube.
   - No marques ninguna opción de "Initialize" (ni README, ni .gitignore, ni licencia).
3. En la terminal, dentro de esta carpeta:

   ```bash
   git status
   ```

   Si aparecen cambios sin guardar, guárdalos primero:

   ```bash
   git add -A
   git commit -m "Migración completa desde Webflow"
   ```

   Después conecta el repositorio y súbelo, cambiando `TU-USUARIO` por tu usuario de GitHub:

   ```bash
   git remote add origin https://github.com/TU-USUARIO/oliflows.git
   git push -u origin main
   ```

   La primera subida pesa unos 200 MB por las fotos y los vídeos, así que puede tardar unos minutos.

---

## Paso 2: Activar GitHub Pages

1. En el repositorio, ve a **Settings → Pages**.
2. En **Build and deployment → Source**, elige **GitHub Actions**.
3. Ve a la pestaña **Actions**. Si el workflow "Deploy to GitHub Pages" falló porque se ejecutó antes de activar Pages, ábrelo y pulsa **Run workflow** (o **Re-run all jobs**).
4. Espera a que salga en verde (unos 3 minutos).

> En esta fase GitHub publica la web en `https://TU-USUARIO.github.io/oliflows/`, y
> **ahí se verá rota (sin estilos ni fotos)**. Es normal: la web está pensada para
> la raíz de su propio dominio. Se ve bien en cuanto se configura el dominio en
> los pasos 3 y 4.

---

## Paso 3: Poner el dominio en GitHub

1. En **Settings → Pages → Custom domain**, escribe `www.oliflows.com` y pulsa **Save**.
   Hasta completar el paso 4, GitHub dirá que la comprobación de DNS falla. Es lo esperado.
2. **Recomendado: verifica el dominio** para que nadie más pueda usarlo en GitHub.
   - Abre tu perfil → **Settings** (los de tu cuenta, no los del repositorio) → **Pages** → **Add a domain**.
   - Escribe `oliflows.com`.
   - GitHub te mostrará un registro **TXT** con un nombre como `_github-pages-challenge-TU-USUARIO` y un valor. Apúntalos para el paso 4.
   - Cuando lo hayas añadido en GoDaddy, vuelve aquí y pulsa **Verify**.

---

## Paso 4: Cambiar el DNS en GoDaddy

1. En GoDaddy, ve a **My Products → oliflows.com → DNS** (o "Manage DNS").
2. **Antes de tocar nada, haz una captura de pantalla de todos los registros**, como copia de seguridad.
3. **No toques** los registros **MX** ni los **TXT** del correo (SPF, DKIM, `google-site-verification`…). El email `info@oliflows.com` depende de ellos.
4. **Borra** los registros que hoy llevan la web a Webflow:
   - Todos los registros **A** (y **AAAA**, si hay) cuyo nombre sea `@`.
   - El registro **CNAME** cuyo nombre sea `www` (hoy apunta a algo de `webflow.com`).
   - Si hay algo en **Forwarding** (reenvío de dominio), quítalo también.
5. **Añade** estos registros:

   | Tipo | Nombre | Valor | TTL |
   |---|---|---|---|
   | A | `@` | `185.199.108.153` | 1 hora |
   | A | `@` | `185.199.109.153` | 1 hora |
   | A | `@` | `185.199.110.153` | 1 hora |
   | A | `@` | `185.199.111.153` | 1 hora |
   | AAAA | `@` | `2606:50c0:8000::153` | 1 hora |
   | AAAA | `@` | `2606:50c0:8001::153` | 1 hora |
   | AAAA | `@` | `2606:50c0:8002::153` | 1 hora |
   | AAAA | `@` | `2606:50c0:8003::153` | 1 hora |
   | CNAME | `www` | `TU-USUARIO.github.io` | 1 hora |
   | TXT | `_github-pages-challenge-TU-USUARIO` | (el valor que te dio GitHub en el paso 3) | 1 hora |

   - El CNAME apunta a `TU-USUARIO.github.io`, **sin** `/oliflows` al final.
   - Estas IPs son las que indica GitHub en su documentación oficial (comprobadas en diciembre de 2026).
6. Guarda los cambios. Suele tardar entre unos minutos y un par de horas, y en el peor caso hasta 48 horas.

---

## Paso 5: Activar HTTPS y comprobar

1. Vuelve a **Settings → Pages** en el repositorio. Cuando la comprobación de DNS salga bien ("DNS check successful"), marca **Enforce HTTPS**.
   Si la casilla está gris, GitHub todavía está generando el certificado. Puede tardar hasta una hora.
2. Comprueba que:
   - https://www.oliflows.com carga la web nueva.
   - https://oliflows.com (sin www) redirige a `www`.
   - Un proyecto, por ejemplo https://www.oliflows.com/projects/north-windsurfing, carga bien.
   - Una URL inventada muestra la página 404 de la web.

---

## Paso 6: Dar de baja Webflow (solo cuando todo lo anterior funcione)

1. En Webflow, ve a **Site settings → Publishing** y quita el dominio personalizado.
2. En **Billing**, cancela el plan del sitio. No hace falta borrar el proyecto: puede quedarse como archivo.
3. **No borres los vídeos de Dropbox.** Las cabeceras de los proyectos todavía los usan (ver "Pendientes").

Opcional, en Google Search Console: añade el sitemap `https://www.oliflows.com/sitemap-index.xml`. Como las URLs son las mismas, no hay que redirigir nada.

---

## Pendientes que dependen de ti

1. **Dos vídeos de cabecera ya no existen en Dropbox:** _North Windsurfing_ y _Holistic Sailing Ibiza_. Dropbox dice "File Deleted", y ya estaban rotos en la web de Webflow. Por ahora la cabecera muestra la foto fija. Para arreglarlo:
   - Exporta un loop corto: MP4 (H.264), 1080p, sin audio, idealmente menos de 10 MB.
   - Guárdalo en `public/videos/projects/` (por ejemplo, `public/videos/projects/north-windsurfing.mp4`).
   - En [`src/data/projects.json`](src/data/projects.json), en ese proyecto, pon `"localPath": "/videos/projects/north-windsurfing.mp4"` dentro de `heroVideo`.
2. **Recomendado: sacar todos los vídeos de Dropbox.** Los 17 proyectos cargan su vídeo de cabecera desde enlaces de Dropbox. Esos enlaces tienen límite de tráfico, se rompen si se mueve o borra el archivo, y 5 son `.mov`, un formato que algunos navegadores no reproducen. Se pasan a `public/videos/projects/` igual que en el punto 1.
3. **Datos para revisar:** se mantuvieron tal cual estaban en Webflow:
   - Contact muestra `info@oliverumpierre.com`, pero el pie de página muestra `info@oliflows.com`.
   - El copyright dice © 2024.

   Si quieres cambiarlos, están en [`src/pages/contact.astro`](src/pages/contact.astro) y [`src/data/site.ts`](src/data/site.ts).

---

## Cómo cambiar la web a partir de ahora

Cada vez que subas un cambio a `main` (`git push`), la web se publica sola en 2 o 3 minutos. Puedes seguirlo en la pestaña **Actions**:

- **En verde:** ya está publicado.
- **En rojo:** hubo un error y **la versión anterior sigue online**. Nada se rompe en la web pública.

Trabajar en local requiere Node 22 o superior:

```bash
npm install
npm run dev        # abre http://localhost:4321
```

| Quiero cambiar… | Dónde |
|---|---|
| Teléfono, email, redes, Google Analytics | [`src/data/site.ts`](src/data/site.ts) |
| Datos de un proyecto (texto, rol, vídeos, fotos, "siguiente proyecto") | [`src/data/projects.json`](src/data/projects.json) |
| Textos de Home, About o Contact | [`src/pages/`](src/pages) |

**Para añadir un proyecto nuevo:**

1. Copia sus fotos a `public/cms/projects/<nombre-del-proyecto>/`.
2. Duplica un proyecto en `projects.json`, cambia los datos y apunta `localPath` a las fotos nuevas. El orden en el archivo es el orden de la Home.
3. Revísalo con `npm run dev` y súbelo con `git push`.

Las versiones reducidas de las fotos se generan solas al publicar. También puedes generarlas a mano con `npm run images`.

**Lo que GitHub Pages no puede hacer:** es un alojamiento estático, sin servidor. No hay formularios (la web de Webflow tampoco los tenía) ni un panel de edición tipo CMS. Si en el futuro quieres editar contenido desde un panel, el repositorio trae preparado Sanity (ver [`CLAUDE.md`](CLAUDE.md)), pero hay que configurarlo aparte.
