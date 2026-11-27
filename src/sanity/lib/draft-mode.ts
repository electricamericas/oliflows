import type { AstroCookies } from "astro";
import { perspectiveCookieName } from "@sanity/preview-url-secret/constants";
import { getEnv } from "../../lib/env";

/**
 * Draft mode authorization.
 *
 * The Sanity perspective cookie must stay readable by the browser (the Visual
 * Editing overlay reads and rewrites it), so its presence CANNOT be what grants
 * access to unpublished content — anyone could set it from the console and read
 * every draft. Instead `/api/draft-mode/enable` — which does validate the
 * Presentation secret — also issues this signed, httpOnly companion cookie, and
 * drafts are only ever served when that signature checks out.
 */
export const DRAFT_AUTH_COOKIE = "sanity-draft-auth";

/** How long a preview session stays valid. */
const TTL_MS = 60 * 60 * 1000; // 1 hour

/** Perspectives a preview session is allowed to ask for. */
const ALLOWED_PERSPECTIVES = new Set(["drafts", "published", "previewDrafts"]);

function bytesToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message),
  );
  return bytesToHex(sig);
}

/** Constant-time-ish comparison (equal length strings of hex). */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Builds the signed cookie value: `<expiresAt>.<signature>`. */
export async function createDraftAuthToken(secret: string): Promise<string> {
  const expiresAt = Date.now() + TTL_MS;
  return `${expiresAt}.${await hmac(secret, String(expiresAt))}`;
}

async function isDraftAuthValid(
  cookies: AstroCookies,
  secret: string | undefined,
): Promise<boolean> {
  if (!secret) return false;
  const raw = cookies.get(DRAFT_AUTH_COOKIE)?.value;
  if (!raw) return false;

  const [expiresRaw, signature] = raw.split(".");
  if (!expiresRaw || !signature) return false;

  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;

  return safeEqual(signature, await hmac(secret, expiresRaw));
}

/** Only returns a perspective when the signed draft cookie validates. */
export async function getDraftModeProps(
  cookies: AstroCookies,
): Promise<{ perspectiveCookie: string | undefined }> {
  const secret = await getEnv("SANITY_API_READ_TOKEN");
  if (!(await isDraftAuthValid(cookies, secret))) {
    return { perspectiveCookie: undefined };
  }

  const raw = cookies.get(perspectiveCookieName)?.value;
  if (!raw) return { perspectiveCookie: "drafts" };

  // Never forward an arbitrary perspective (e.g. "raw") from a client cookie.
  const decoded = decodeURIComponent(raw);
  if (decoded.startsWith("[")) return { perspectiveCookie: raw }; // release stack
  return {
    perspectiveCookie: ALLOWED_PERSPECTIVES.has(decoded) ? raw : "drafts",
  };
}

/** True when the request is an authorized Presentation preview. */
export async function isDraftMode(cookies: AstroCookies): Promise<boolean> {
  const secret = await getEnv("SANITY_API_READ_TOKEN");
  return isDraftAuthValid(cookies, secret);
}
