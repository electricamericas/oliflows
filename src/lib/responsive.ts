// srcset para las fotos de public/cms (proyectos). Las versiones reducidas las
// genera scripts/optimize-images.mjs antes de cada build; si una foto aún no
// está en el manifiesto, se usa el original tal cual.
import manifest from "../data/cms-images.json";

type Entry = { width: number; variants: [number, string][] };
// El JSON infiere los pares [ancho, url] como arrays sueltos: se tipan aquí.
const IMAGES = manifest as unknown as Record<string, Entry>;

/** Ancho máximo que se sirve: los originales más grandes no se descargan nunca. */
const MAX_WIDTH = 2400;

export function responsive(path: string | null | undefined): { src?: string; srcset?: string } {
  if (!path) return {};
  const entry = IMAGES[path];
  if (!entry || entry.variants.length === 0) return { src: path };

  const candidates = [...entry.variants];
  // Si el original no pasa de 2400 px, es el tamaño más grande disponible
  if (entry.width <= MAX_WIDTH) candidates.push([entry.width, path]);

  return {
    src: entry.variants.find(([w]) => w === 1600)?.[1] ?? candidates[candidates.length - 1][1],
    srcset: candidates.map(([w, url]) => `${url} ${w}w`).join(", "),
  };
}

/** Una sola versión, la más cercana por arriba a `width` (pósters de vídeo, og:image). */
export function sized(path: string | null | undefined, width: number): string | undefined {
  if (!path) return undefined;
  const entry = IMAGES[path];
  if (!entry || entry.variants.length === 0) return path;
  const match = entry.variants.find(([w]) => w >= width);
  if (match) return match[1];
  return entry.width <= MAX_WIDTH ? path : entry.variants[entry.variants.length - 1][1];
}
