import type { APIRoute } from "astro";
import { perspectiveCookieName } from "@sanity/preview-url-secret/constants";
import { DRAFT_AUTH_COOKIE } from "../../../sanity/lib/draft-mode";

export const prerender = false;

export const GET: APIRoute = async ({ cookies, redirect }) => {
  cookies.delete(perspectiveCookieName, { path: "/" });
  cookies.delete(DRAFT_AUTH_COOKIE, { path: "/" });
  return redirect("/", 307);
};
