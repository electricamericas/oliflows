#!/usr/bin/env node
// Versiones ligeras de las fotos de los proyectos (public/cms/**).
//
// Las fotos de public/cms son los originales que se subieron a Webflow (hasta
// 6720 px y varios MB). Webflow servía copias reducidas con srcset; esto hace
// lo mismo: junto a cada original crea <nombre>.w800.jpg, .w1600.jpg y
// .w2400.jpg (solo los anchos menores que el original) y escribe
// src/data/cms-images.json, que usa src/lib/responsive.ts para el srcset.
//
// Se ejecuta solo antes de cada build (`prebuild` en package.json) y salta lo
// que ya existe, así que al añadir fotos nuevas basta con `npm run build`
// (o `npm run images`). Los originales no se tocan.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const SOURCE_DIR = path.join(PUBLIC, "cms");
const MANIFEST = path.join(ROOT, "src", "data", "cms-images.json");
const WIDTHS = [800, 1600, 2400];
const QUALITY = 80;

const isVariant = (file) => /\.w\d+\.jpg$/i.test(file);
const isImage = (file) => /\.(jpe?g|png|webp)$/i.test(file) && !isVariant(file);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

const variantFile = (file, w) => file.replace(/\.[^.]+$/, `.w${w}.jpg`);
const toPublicUrl = (file) => "/" + path.relative(PUBLIC, file).split(path.sep).join("/");

const files = walk(SOURCE_DIR).filter(isImage).sort();
const manifest = {};
let created = 0;

for (const file of files) {
  const meta = await sharp(file).metadata();
  // Ancho tal como se ve (las fotos giradas por EXIF tienen alto y ancho cruzados)
  const width = (meta.orientation ?? 1) >= 5 ? meta.height : meta.width;
  const variants = [];

  for (const w of WIDTHS.filter((w) => w < width)) {
    const out = variantFile(file, w);
    if (!fs.existsSync(out)) {
      await sharp(file)
        .rotate() // aplica la orientación EXIF antes de reducir
        .resize({ width: w, withoutEnlargement: true })
        .jpeg({ quality: QUALITY, mozjpeg: true })
        .toFile(out);
      created++;
    }
    variants.push([w, toPublicUrl(out)]);
  }

  manifest[toPublicUrl(file)] = { width, variants };
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `[images] ${files.length} originales en public/cms · ${created} versiones nuevas · manifiesto en src/data/cms-images.json`,
);
