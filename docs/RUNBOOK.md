# Runbook — nuevo proyecto de cliente (de cero a publicado)

Flujo de la agencia. Modelo: **el cliente es dueño de las cuentas** (GitHub,
hosting, Sanity) y os invita; vosotros operáis con vuestras CLIs ya logueadas,
sin volver a autenticaros por proyecto.

> **Hosting:** el template no está atado a ninguno. Se elige por proyecto con
> `DEPLOY_TARGET` (`node` | `netlify` | `vercel`). Cloudflare está fuera por un
> bug del adapter (ver `CLAUDE.md`).

> **Tiempo real:** ~20 min de trabajo tuyo, tras recibir los accesos.

---

## Fase 0 — El cliente crea sus cuentas (una vez)

Envíale [`ONBOARDING-CLIENTE.md`](./ONBOARDING-CLIENTE.md). Son 3 registros
gratuitos + invitaros. No sigas hasta tener las 3 invitaciones aceptadas.

**Alternativa si el cliente es poco técnico:** crea tú las cuentas usando **su
email** (él es el dueño y quien paga; tú operas). Mismo resultado, cero fricción.

---

## Fase 1 — Proyecto + repositorio

**A. Un solo comando** (recomendado):

```bash
nuevo-cliente "Panadería López"
```

Crea el repo privado desde el template, lo clona en `~/repos`, instala
dependencias, prepara el `.env`, lanza `sanity init` y abre el editor.
Opciones: `--owner <cuenta-del-cliente>`, `--skip-sanity`, `--no-open`.

> Instalación (una vez): `cp scripts/nuevo-cliente.sh ~/.local/bin/nuevo-cliente && chmod +x ~/.local/bin/nuevo-cliente`

**B. A mano, desde el template de GitHub**:
https://github.com/nachoapogeo/astro-lumos-template

```bash
gh repo create <ORG-CLIENTE>/<proyecto> --private \
  --template nachoapogeo/astro-lumos-template --clone
cd <proyecto> && npm install
```

**C. Desde tu copia local** (sin GitHub de por medio):

```bash
# desde la carpeta del template
npm run new -- ../<proyecto> --name <proyecto>
cd ../<proyecto>
npm install
git init && git add -A && git commit -m "Initial commit from template"
gh repo create <ORG-CLIENTE>/<proyecto> --private --source=. --push
```

`npm run new` copia ~0,5 MB: sin `node_modules`, sin `dist`, sin secretos ni el
export de Webflow del cliente anterior. **Nunca dupliques con Finder.**

## Fase 2 — Sanity (contenido)

Todo por CLI, sin tocar el navegador (probado end-to-end):

```bash
# 1. Proyecto (si tienes varias orgs, hay que indicarla)
npx sanity@latest organizations list          # copia el ID de la org
npx sanity@latest projects create "Nombre Cliente" --organization <ORG_ID>
#    → devuelve el projectId, p.ej. bxz7t06r

# 2. Dataset
npx sanity@latest dataset create production --visibility public

# 3. Tokens (el CLI los crea; no hace falta sanity.io/manage)
npx sanity@latest tokens create "web-read"  --role viewer --yes   # → SANITY_API_READ_TOKEN
npx sanity@latest tokens create "web-write" --role editor --yes   # → SANITY_API_WRITE_TOKEN
```

Pon el `projectId` y los tokens en `.env`.

Configura el entorno local:

```bash
cp .env.example .env    # projectId, dataset, tokens y (opcional) Resend
npm run dev             # web en /, Studio en /studio
npm run sanity:import   # (opcional) contenido demo
```

CORS (necesario para que el Studio funcione fuera de localhost):

```bash
npx sanity@latest cors add "https://<dominio-de-produccion>" --credentials
npx sanity@latest cors add "http://localhost:4321" --credentials
```

## Fase 3 — Diseño

- **Web nueva:** remapea `src/styles/brand.css` (marca + tipografía).
- **Migración de Webflow:** deja el export en `import/` y sigue el *Modo B* de
  `CLAUDE.md` (fidelidad 1:1 + `npm run shots` para verificar).
- **Al terminar (obligatorio):** reescribe el `CLAUDE.md` del repo para que
  describa *esta web* y no el template — `cp docs/CLAUDE.proyecto.md CLAUDE.md` y
  rellena los `<…>`. Ver *Cerrar el proyecto* en `CLAUDE.md`. Sin esto, la próxima
  sesión (o la IA del cliente) trabaja a ciegas.

## Fase 4 — Despliegue

Elige host y pon `DEPLOY_TARGET` en `.env` y en las variables del host.

### Netlify (gratis, permite uso comercial)

```bash
npx netlify-cli login          # una sola vez
npx netlify-cli init           # conecta el repo del cliente
```
Build `npm run build`, publish `dist`. Variables en **Site settings ▸ Environment
variables**. Detecta el adapter solo (`NETLIFY=true`).

### Vercel

```bash
npx vercel link && npx vercel --prod
```
Variables en **Settings ▸ Environment Variables**. Se autodetecta (`VERCEL=1`).

### Node (VPS / Render / Fly / Docker)

`npm run build` genera `dist/server/entry.mjs`; arráncalo con
`node dist/server/entry.mjs` detrás de un proxy. Variables por entorno del sistema.

> ⚠️ **El `.env` NO se sube al repo**: si no defines las variables en el panel del
> host, el build sale adelante pero la web devuelve **404** (no encuentra el
> contenido). Es el fallo nº1 al desplegar por primera vez.

**En cualquiera de los tres**, define estas variables (las que uses):

| Variable | Para |
|---|---|
| `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` | leer contenido |
| `SANITY_API_READ_TOKEN` | preview / borradores |
| `SANITY_API_WRITE_TOKEN` | guardar formularios en Sanity |
| `RESEND_API_KEY`, `FORM_FROM_EMAIL`, `FORM_NOTIFY_EMAIL` | emails del formulario |
| `PUBLIC_SITE_URL` | canonical, og:url y sitemap (p.ej. `https://cliente.com`) |

Atajo con Vercel CLI (así se hizo en el ensayo):

```bash
printf '%s' "bxz7t06r" | vercel env add PUBLIC_SANITY_PROJECT_ID production --force
# …repite para DATASET, API_VERSION, DEPLOY_TARGET y los dos tokens
vercel --yes --prod        # redespliega para que las tome
```

Dominio + SSL: en el panel del host. A partir de aquí, cada push a `main` publica
y cada PR genera **URL de preview** (Netlify y Vercel lo hacen automáticamente).

## Fase 5 — Formularios (Resend)

1. El cliente crea cuenta en [resend.com](https://resend.com) (free: 3.000/mes).
2. **Domains** ▸ añade su dominio y pon los registros DNS (3 registros; se verifica en minutos).
3. **API Keys** ▸ crea una → `RESEND_API_KEY` en las variables del host.
4. `FORM_FROM_EMAIL` = remitente verificado (p.ej. `Web <web@cliente.com>`).
   `FORM_NOTIFY_EMAIL` = quién recibe el aviso (admite varios separados por coma).
5. Prueba enviando el formulario: debe aparecer en Studio ▸ *Form submissions*,
   llegar el aviso interno y la auto-respuesta al remitente.

## Fase 6 — Entrega al cliente

1. **Sustituye el CLAUDE.md** del repo por `docs/CLAUDE.cliente.md` (rellena los
   `<…>`). Es lo que gobierna a su IA. El CLAUDE.md de proyecto que escribiste al
   cerrar la Fase 3 no se tira: muévelo a `docs/PROYECTO.md` y enlázalo desde el
   nuevo CLAUDE.md — es la ficha técnica de la web.

   ```bash
   git mv CLAUDE.md docs/PROYECTO.md
   cp docs/CLAUDE.cliente.md CLAUDE.md   # y rellena los <…>
   ```
2. Invítale al **Studio de Sanity** (rol *Editor*) — ahí edita su contenido.
3. Si va a usar **Claude Code**: que instale la app, se suscriba a Claude y
   conecte el repo. El `CLAUDE.md` del punto 1 le impone el circuito seguro
   (rama → PR → preview → merge).
4. Protege `main` en GitHub — exige PR **y** que pase el CI:

```bash
gh api -X PUT repos/<ORG>/<proyecto>/branches/main/protection \
  -H "Accept: application/vnd.github+json" \
  -f "required_status_checks[strict]=true" \
  -f "required_status_checks[contexts][]=Types & build" \
  -F "enforce_admins=false" \
  -F "required_pull_request_reviews[required_approving_review_count]=0" \
  -F "restrictions=null"
```

Así ni el cliente ni su IA publican sin pasar por preview y sin compilar.

---

## Checklist final

- [ ] `npm run check` y `npm run build` sin errores
- [ ] `npm run shots` → sin overflow horizontal, capturas revisadas
- [ ] Formulario probado de punta a punta (Sanity + 2 emails)
- [ ] Visual editing OK (Presentation carga la web en el Studio)
- [ ] Dominio + SSL activos
- [ ] `main` protegida y cliente invitado al Studio
- [ ] `CLAUDE.md` reescrito describiendo esta web (o en `docs/PROYECTO.md` si el
      repo se entrega al cliente)
- [ ] `CLAUDE.md` del cliente en su sitio, con datos rellenados

## Mantenimiento multi-proyecto

- Tus CLIs (`gh`, `sanity`, `netlify`/`vercel`) quedan logueadas: operas sobre cualquier
  cliente sin re-autenticarte.
- Mejora del template → propágala a clientes con un `git remote add template …`
  + cherry-pick, o rehaciendo el componente concreto.
- Revisa cuotas: Sanity free (3 usuarios / ancho de banda) y Resend free
  (3.000 emails/mes) son los primeros techos que tocarás.
- Cambiar de host es cambiar `DEPLOY_TARGET` — no toca código.
