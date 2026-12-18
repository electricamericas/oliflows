import type { APIRoute } from "astro";
import { validatePreviewUrl } from "@sanity/preview-url-secret";
import { perspectiveCookieName } from "@sanity/preview-url-secret/constants";
import { sanityClient } from "sanity:client";
import { getEnv } from "../../../lib/env";
import {
  DRAFT_AUTH_COOKIE,
  createDraftAuthToken,
} from "../../../sanity/lib/draft-mode";

export const prerender = false;

export const GET: APIRoute = async ({ request, cookies, redirect }) => {
  const token = await getEnv("SANITY_API_READ_TOKEN");
  if (!token) {
    return new Response("Server misconfigured: missing SANITY_API_READ_TOKEN", {
      status: 500,
    });
  }

  const clientWithToken = sanityClient.withConfig({ token });
  const {
    isValid,
    redirectTo = "/",
    studioPreviewPerspective,
  } = await validatePreviewUrl(clientWithToken, request.url);

  if (!isValid) {
    return new Response("Invalid secret", { status: 401 });
  }

  // Readable by the browser: the Visual Editing overlay needs to read/rewrite it.
  cookies.set(perspectiveCookieName, studioPreviewPerspective ?? "drafts", {
    httpOnly: false,
    sameSite: "none",
    secure: true,
    path: "/",
  });

  // The one that actually authorizes drafts: signed and not readable from JS,
  // so the perspective cookie alone can't unlock unpublished content.
  cookies.set(DRAFT_AUTH_COOKIE, await createDraftAuthToken(token), {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    path: "/",
  });

  return redirect(redirectTo, 307);
};
