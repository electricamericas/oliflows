import { defineCliConfig } from "sanity/cli";

const projectId =
  process.env.PUBLIC_SANITY_PROJECT_ID ?? process.env.SANITY_STUDIO_PROJECT_ID;
const dataset =
  process.env.PUBLIC_SANITY_DATASET ??
  process.env.SANITY_STUDIO_DATASET ??
  "production";

export default defineCliConfig({
  api: { projectId, dataset },
  // Enables `sanity typegen` to read GROQ queries from the Astro app.
  studioHost: undefined,
});
