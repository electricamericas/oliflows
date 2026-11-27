#!/usr/bin/env bash
# nuevo-cliente — crea un proyecto de cliente desde el template en un solo paso.
#
#   nuevo-cliente panaderia-lopez
#   nuevo-cliente panaderia-lopez --owner acme-sl     # repo en la cuenta del cliente
#   nuevo-cliente panaderia-lopez --skip-sanity       # sin lanzar sanity init
#   nuevo-cliente panaderia-lopez --no-open           # sin abrir el editor
#
# Hace: crear repo en GitHub (privado, desde el template) → clonar en ~/repos →
#       npm install → preparar .env → sanity init → abrir el editor.
#
# Config por variables de entorno (opcional):
#   NC_TEMPLATE   repo plantilla        (por defecto nachoapogeo/astro-lumos-template)
#   NC_OWNER      dueño por defecto     (por defecto nachoapogeo)
#   NC_DIR        dónde clonar          (por defecto ~/repos)
#   NC_EDITOR     app a abrir           (por defecto Antigravity)

set -euo pipefail

TEMPLATE="${NC_TEMPLATE:-nachoapogeo/astro-lumos-template}"
OWNER="${NC_OWNER:-nachoapogeo}"
BASE_DIR="${NC_DIR:-$HOME/repos}"
EDITOR_APP="${NC_EDITOR:-Antigravity IDE}"

NAME=""
DO_SANITY=1
DO_OPEN=1

while [[ $# -gt 0 ]]; do
  case "$1" in
    --owner)       OWNER="$2"; shift 2 ;;
    --skip-sanity) DO_SANITY=0; shift ;;
    --no-open)     DO_OPEN=0; shift ;;
    -h|--help)
      sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'
      exit 0 ;;
    -*)
      echo "Opción desconocida: $1" >&2; exit 1 ;;
    *)
      if [[ -z "$NAME" ]]; then NAME="$1"; else echo "Sobra el argumento: $1" >&2; exit 1; fi
      shift ;;
  esac
done

if [[ -z "$NAME" ]]; then
  echo "Uso: nuevo-cliente <nombre-del-proyecto> [--owner <cuenta>] [--skip-sanity] [--no-open]" >&2
  exit 1
fi

# Normaliza el nombre a un slug válido para repo y carpeta.
# (iconv //TRANSLIT en macOS parte los acentos — mapeo explícito en su lugar.)
SLUG=$(printf '%s' "$NAME" \
  | sed -E 's/á|à|ä|â|Á|À|Ä|Â/a/g; s/é|è|ë|ê|É|È|Ë|Ê/e/g; s/í|ì|ï|î|Í|Ì|Ï|Î/i/g;
             s/ó|ò|ö|ô|Ó|Ò|Ö|Ô/o/g; s/ú|ù|ü|û|Ú|Ù|Ü|Û/u/g; s/ñ|Ñ/n/g; s/ç|Ç/c/g' \
  | tr '[:upper:]' '[:lower:]' \
  | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')

if [[ -z "$SLUG" ]]; then
  echo "✗ El nombre '$NAME' no produce un identificador válido." >&2
  exit 1
fi

DEST="$BASE_DIR/$SLUG"

if [[ -e "$DEST" ]]; then
  echo "✗ Ya existe $DEST" >&2
  exit 1
fi

command -v gh >/dev/null 2>&1 || { echo "✗ Falta GitHub CLI (brew install gh)" >&2; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "✗ gh no está autenticado (gh auth login)" >&2; exit 1; }

echo ""
echo "  Proyecto : $SLUG"
echo "  Repo     : $OWNER/$SLUG (privado)"
echo "  Carpeta  : $DEST"
echo ""

mkdir -p "$BASE_DIR"
cd "$BASE_DIR"

echo "→ Creando el repositorio desde el template…"
gh repo create "$OWNER/$SLUG" --private --template "$TEMPLATE" --clone >/dev/null
echo "  ✓ $OWNER/$SLUG creado y clonado"

cd "$DEST"

# El repo nace con el nombre del template; pásalo al del cliente antes de
# instalar, para que el lockfile ya salga con el nombre correcto.
if [[ -f package.json ]]; then
  node -e '
    const fs = require("fs");
    const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
    pkg.name = process.argv[1];
    pkg.version = "0.1.0";
    fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
  ' "$SLUG"
  echo "  ✓ package.json renombrado a \"$SLUG\""
fi

echo "→ Instalando dependencias (tarda ~1 min)…"
npm install --silent >/dev/null 2>&1
echo "  ✓ dependencias listas"

if [[ -f .env.example && ! -f .env ]]; then
  cp .env.example .env
  echo "  ✓ .env preparado (rellena projectId y tokens)"
fi

if [[ "$DO_SANITY" -eq 1 ]]; then
  echo ""
  echo "→ Creando el proyecto de Sanity (te pedirá login y organización)…"
  echo "  · Elige 'production' como dataset."
  echo "  · Si prefieres hacerlo luego: Ctrl-C y ejecuta 'npx sanity@latest init'."
  echo ""
  npx sanity@latest init || echo "  ⚠️  Sanity no se completó — puedes lanzarlo luego con 'npx sanity@latest init'"
fi

if [[ "$DO_OPEN" -eq 1 ]]; then
  # Los IDE tipo VS Code traen un CLI dentro del .app que SÍ abre una ventana
  # nueva con la carpeta (`open -a` solo trae la app al frente si ya está viva).
  CLI=""
  for candidate in \
    "/Applications/${EDITOR_APP}.app/Contents/Resources/app/bin/antigravity-ide" \
    "/Applications/Antigravity IDE.app/Contents/Resources/app/bin/antigravity-ide" \
    "/Applications/${EDITOR_APP}.app/Contents/Resources/app/bin/code" \
    "/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" \
    "/Applications/Cursor.app/Contents/Resources/app/bin/cursor"; do
    if [[ -x "$candidate" ]]; then CLI="$candidate"; break; fi
  done

  if [[ -n "$CLI" ]]; then
    "$CLI" "$DEST" >/dev/null 2>&1 &
    APP_NAME=$(printf '%s' "$CLI" | sed -E 's#^/Applications/([^/]+)\.app/.*#\1#')
    echo "  ✓ abriendo ventana en ${APP_NAME:-$EDITOR_APP}"
  elif open -na "$EDITOR_APP" --args "$DEST" 2>/dev/null; then
    echo "  ✓ abriendo en $EDITOR_APP"
  else
    echo "  ⚠️  No pude abrir el editor — ábrelo a mano en $DEST"
  fi
fi

cat <<EOF

✓ Listo — $DEST

Siguiente:
  1. Rellena .env  (PUBLIC_SANITY_PROJECT_ID y los tokens)
  2. npm run dev   → web en / · Studio en /studio · styleguide en /styleguide
  3. Abre Claude Code en la carpeta y pídele lo que necesites
     (p.ej. "migra el Webflow que dejé en import/")

EOF
