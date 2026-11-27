import type { ClientPerspective, QueryParams } from "@sanity/client";
import { sanityClient } from "sanity:client";
import { getEnvSync } from "../../lib/env";

/** Build-time / node fallback. Callers pass `token` from `getEnv(…)`. */
const fallbackToken = getEnvSync("SANITY_API_READ_TOKEN");

function parsePerspective(raw: string | undefined): ClientPerspective | undefined {
  if (!raw) return undefined;
  const decoded = decodeURIComponent(raw);
  if (decoded.startsWith("[")) {
    try {
      return JSON.parse(decoded) as ClientPerspective;
    } catch {
      return undefined;
    }
  }
  return decoded as ClientPerspective;
}

/**
 * Fetches content for a request. In draft mode (a perspective cookie is present)
 * it pulls drafts with stega encoding on, so the Presentation preview shows
 * unpublished edits and every string becomes click-to-edit. Otherwise it serves
 * published content, stega-free, from the CDN. Returns `null` on failure so a
 * page can render a graceful fallback before Sanity is configured.
 */
export async function loadQuery<QueryResponse>({
  query,
  params,
  perspectiveCookie,
  token: tokenOverride,
}: {
  query: string;
  params?: QueryParams;
  perspectiveCookie?: string | undefined;
  /** Read token. Pass `await getEnv("SANITY_API_READ_TOKEN")` from the page. */
  token?: string | undefined;
}): Promise<{ data: QueryResponse | null; perspective: ClientPerspective }> {
  const token = tokenOverride ?? fallbackToken;
  const draftMode = Boolean(perspectiveCookie);
  if (draftMode && !token) {
    throw new Error(
      "SANITY_API_READ_TOKEN is required for Visual Editing / draft mode.",
    );
  }

  const perspective: ClientPerspective = draftMode
    ? (parsePerspective(perspectiveCookie) ?? "drafts")
    : "published";

  try {
    // Published reads go through the Sanity CDN (faster, far cheaper on API
    // requests); draft reads must bypass it to always see the latest edit.
    const client = draftMode
      ? sanityClient.withConfig({ useCdn: false })
      : sanityClient.withConfig({ useCdn: true });

    const { result } = await client.fetch<QueryResponse>(
      query,
      params ?? {},
      {
        filterResponse: false,
        perspective,
        resultSourceMap: draftMode ? "withKeyArraySelector" : false,
        stega: draftMode,
        ...(draftMode ? { token } : {}),
      },
    );
    return { data: (result ?? null) as QueryResponse | null, perspective };
  } catch (error) {
    console.error("[loadQuery] Sanity fetch failed:", error);
    return { data: null, perspective };
  }
}
