import { defineConfig } from "astro/config";
import sanity from "@sanity/astro";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { loadEnv } from "vite";

const {
  PUBLIC_SANITY_PROJECT_ID,
  PUBLIC_SANITY_DATASET,
  PUBLIC_SANITY_API_VERSION,
  DEPLOY_TARGET,
  PUBLIC_SITE_URL,
} = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");

/* ---------------------------------------------------------------------------
 * HOSTING — pick per project, no code changes needed.
 *
 * Set DEPLOY_TARGET in `.env` (or in the host's env vars):
 *   static   → default in Oliflows. Plain HTML/CSS/JS in `dist/`, no server:
 *              this is what GitHub Pages serves (.github/workflows/deploy.yml).
 *              The template's on-demand routes (Sanity page builder, draft mode,
 *              /api/form) can't run here; they live disabled as `_*.astro`
 *              files in src/pages (see CLAUDE.md).
 *   node     → Any Node host (VPS, Render, Fly, Docker).
 *   netlify  → Netlify (free tier allows commercial use)
 *   vercel   → Vercel
 *
 * Netlify/Vercel auto-detect via their own CI env vars, so you usually don't
 * even need to set it there.
 *
 * NOTE: Cloudflare is intentionally NOT wired up — as of 2026-07 the
 * `@astrojs/cloudflare` adapter renders every page as "[object Object]"
 * (verified across adapter 14.0.2/14.1.3/14.1.6 × astro 7.0.3/7.0.7/7.0.9).
 * Re-add it here once that's fixed upstream.
 * ------------------------------------------------------------------------- */
const target =
  DEPLOY_TARGET ||
  (process.env.NETLIFY ? "netlify" : process.env.VERCEL ? "vercel" : "static");
const isStatic = target === "static";

async function resolveAdapter() {
  switch (target) {
    case "static":
      return undefined;
    case "netlify": {
      const { default: netlify } = await import("@astrojs/netlify");
      return netlify();
    }
    case "vercel": {
      const { default: vercel } = await import("@astrojs/vercel");
      return vercel();
    }
    default: {
      const { default: node } = await import("@astrojs/node");
      return node({ mode: "standalone" });
    }
  }
}

// `output: "static"` keeps marketing pages prerendered; routes that opt out with
// `export const prerender = false` (content pages, form + draft-mode endpoints)
// render on demand — needed to read the draft cookie for Sanity Visual Editing.
export default defineConfig({
  output: "static",
  // La barra de dev tapa parte de las capturas de `npm run shots`
  devToolbar: { enabled: false },
  adapter: await resolveAdapter(),
  // Same URLs as the old Webflow site: /about, /projects/<slug> (no trailing
  // slash). "file" emits about.html, which GitHub Pages serves at /about with
  // no redirect, so links already indexed by Google keep working as they are.
  build: { format: "file" },
  trailingSlash: "never",
  // Absolute URLs for canonical tags, og:url and the sitemap. Set
  // PUBLIC_SITE_URL per client (e.g. https://cliente.com).
  site: PUBLIC_SITE_URL || "http://localhost:4321",
  integrations: [
    sanity({
      projectId: PUBLIC_SANITY_PROJECT_ID,
      dataset: PUBLIC_SANITY_DATASET,
      apiVersion: PUBLIC_SANITY_API_VERSION ?? "2024-10-01",
      // `false` while editing (fresh drafts); published reads still hit the CDN
      // via the per-request client config in load-query.ts.
      useCdn: false,
      // Embeds the whole Sanity Studio at /studio — one repo, one deploy.
      // Off on the static (GitHub Pages) build: Sanity isn't set up yet and the
      // Studio would ship a public login page. Once it is, host the Studio
      // with `npx sanity deploy` (<name>.sanity.studio) instead.
      studioBasePath: isStatic ? undefined : "/studio",
      // Stega powers click-to-edit: invisible markers in the rendered text link
      // each string back to its field in the embedded Studio.
      stega: {
        studioUrl: "/studio",
      },
    }),
    react(),
    // Only emits a sitemap once PUBLIC_SITE_URL is set to the real domain.
    ...(PUBLIC_SITE_URL
      ? [
          sitemap({
            filter: (page) => !page.includes("/studio"),
          }),
        ]
      : []),
  ],
  vite: {
    optimizeDeps: {
      include: ["react/compiler-runtime"],
    },
  },
});
