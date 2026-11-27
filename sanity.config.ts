import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { presentationTool } from "sanity/presentation";
import { visionTool } from "@sanity/vision";

import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";

// Read from Vite (Studio bundle) with a Node/CLI fallback.
const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
const projectId =
  env.PUBLIC_SANITY_PROJECT_ID ??
  process.env.PUBLIC_SANITY_PROJECT_ID ??
  process.env.SANITY_STUDIO_PROJECT_ID ??
  "";
const dataset =
  env.PUBLIC_SANITY_DATASET ??
  process.env.PUBLIC_SANITY_DATASET ??
  process.env.SANITY_STUDIO_DATASET ??
  "production";
const apiVersion =
  env.PUBLIC_SANITY_API_VERSION ?? process.env.PUBLIC_SANITY_API_VERSION ?? "2024-10-01";

const previewOrigin =
  typeof window !== "undefined" ? window.location.origin : "http://localhost:4321";

export default defineConfig({
  name: "default",
  title: "Astro + Webflow Template",
  // Matches astro.config.mjs `studioBasePath`.
  basePath: "/studio",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool({ structure }),
    presentationTool({
      // Live preview + click-to-edit against the running Astro site.
      previewUrl: {
        origin: previewOrigin,
        previewMode: {
          enable: "/api/draft-mode/enable",
        },
      },
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
