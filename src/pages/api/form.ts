import type { APIRoute } from "astro";
import { sanityClient } from "sanity:client";
import { getEnv } from "../../lib/env";

// Runs on demand (serverless function / node route).
export const prerender = false;

const MAX_FIELD_LEN = 5000;
/** Hard caps so a single POST can't blow up memory, Sanity or the email. */
const MAX_FIELDS = 40;
const MAX_TOTAL_LEN = 20_000;

/* --------------------------------------------------------------------------
 * Rate limiting (in-memory, per instance).
 *
 * Good enough to stop casual abuse: floods of auto-replies sent from the
 * client's verified domain, and junk piling up in their Studio. It resets on
 * cold start and isn't shared between instances, so for a high-traffic site put
 * a real WAF / Turnstile in front as well.
 * ----------------------------------------------------------------------- */
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 min
const RATE_MAX = 5; // submissions per IP per window
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  // Keep the map from growing unbounded on long-lived instances.
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(k);
    }
  }
  return false;
}

/** Strips CR/LF and clamps length — for values interpolated into a subject. */
function headerSafe(s: string, max = 120): string {
  return s.replace(/[\r\n]+/g, " ").trim().slice(0, max);
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

/**
 * Handles a website form submission:
 *   1. stores it in Sanity (the client sees it in the Studio), and
 *   2. emails an internal notification + an auto-reply to the sender (Resend).
 *
 * Every step is optional and degrades gracefully: if no write token is set the
 * submission isn't stored; if Resend isn't configured no email is sent. The
 * endpoint only fails hard on invalid input.
 *
 * Accepts JSON or classic form-encoded posts, so it works with or without JS.
 */
export const POST: APIRoute = async ({ request, clientAddress }) => {
  const ip = (() => {
    try {
      return (
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        clientAddress ||
        "unknown"
      );
    } catch {
      return "unknown";
    }
  })();

  if (rateLimited(ip)) {
    return json({ ok: false, error: "Too many submissions. Try again later." }, 429);
  }

  const data: Record<string, string> = {};

  /** Appends, so repeated names (checkbox groups) keep every value. */
  const put = (k: string, v: string) => {
    const value = v.slice(0, MAX_FIELD_LEN);
    data[k] = data[k] ? `${data[k]}, ${value}` : value;
  };

  try {
    const ctype = request.headers.get("content-type") ?? "";
    if (ctype.includes("application/json")) {
      const raw = (await request.json()) as Record<string, unknown>;
      for (const [k, v] of Object.entries(raw)) {
        if (v != null) put(k, Array.isArray(v) ? v.join(", ") : String(v));
      }
    } else {
      const form = await request.formData();
      for (const [k, v] of form.entries()) {
        if (typeof v === "string") put(k, v);
      }
    }
  } catch {
    return json({ ok: false, error: "Invalid payload" }, 400);
  }

  const keyCount = Object.keys(data).length;
  const totalLen = Object.values(data).reduce((n, v) => n + v.length, 0);
  if (keyCount > MAX_FIELDS || totalLen > MAX_TOTAL_LEN) {
    return json({ ok: false, error: "Payload too large" }, 413);
  }

  // Honeypot: silently accept bots so they don't retry.
  if (data._gotcha) return json({ ok: true });
  delete data._gotcha;

  const formName = data._formName || "Contact";
  delete data._formName;

  const email = (data.email ?? "").trim();
  const name = (data.name ?? "").trim();
  const message = (data.message ?? "").trim();
  const subject = (data.subject ?? "").trim();

  if (!email || !isEmail(email)) {
    return json({ ok: false, error: "A valid email is required" }, 400);
  }

  const submittedAt = new Date().toISOString();
  const pageUrl = request.headers.get("referer") ?? "";
  // Index-prefixed so two field names can never produce the same _key (Sanity
  // arrays need unique keys or the Studio misbehaves).
  const fields = Object.entries(data).map(([key, value], i) => ({
    _key: `f${i}-${key.replace(/[^a-zA-Z0-9]/g, "").slice(0, 16)}`,
    _type: "field",
    key,
    value,
  }));

  // --- 1. Store in Sanity (needs a token with write access) ---
  const writeToken = await getEnv("SANITY_API_WRITE_TOKEN");
  if (writeToken) {
    try {
      await sanityClient
        .withConfig({ token: writeToken, useCdn: false })
        .create({
          _type: "submission",
          formName,
          name,
          email,
          subject,
          message,
          fields,
          submittedAt,
          pageUrl,
        });
    } catch (err) {
      console.error("[form] Sanity write failed:", err);
    }
  }

  // --- 2. Email via Resend (notification + auto-reply) ---
  const resendKey = await getEnv("RESEND_API_KEY");
  const from = await getEnv("FORM_FROM_EMAIL");
  const notify = await getEnv("FORM_NOTIFY_EMAIL");

  if (resendKey && from) {
    const rows = Object.entries(data)
      .map(
        ([k, v]) =>
          `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`,
      )
      .join("");

    const send = (payload: Record<string, unknown>) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

    try {
      const jobs: Promise<Response>[] = [];

      // 2a. Internal notification
      if (notify) {
        jobs.push(
          send({
            from,
            to: notify.split(",").map((s) => s.trim()).filter(Boolean),
            reply_to: email,
            subject: headerSafe(
              `New ${formName} submission${name ? ` — ${name}` : ""}`,
            ),
            html: `<h2 style="font-family:system-ui">New ${esc(formName)} submission</h2>
<table style="font-family:system-ui;font-size:14px;border-collapse:collapse">${rows}</table>
<p style="font-family:system-ui;font-size:12px;color:#888">Sent from ${esc(pageUrl)}</p>`,
          }),
        );
      }

      // 2b. Auto-reply to whoever filled the form
      jobs.push(
        send({
          from,
          to: [email],
          subject: `We received your message`,
          html: `<div style="font-family:system-ui;font-size:15px;line-height:1.6">
<p>Hi${name ? ` ${esc(name)}` : ""},</p>
<p>Thanks for getting in touch — we've received your message and will get back to you shortly.</p>
${message ? `<blockquote style="margin:16px 0;padding-left:12px;border-left:3px solid #ddd;color:#555">${esc(message)}</blockquote>` : ""}
<p>Best regards</p></div>`,
        }),
      );

      await Promise.allSettled(jobs);
    } catch (err) {
      console.error("[form] Resend failed:", err);
    }
  }

  // Classic (no-JS) posts get redirected back with a success flag. Only ever
  // redirect to a same-origin path, and never to a header-injecting value.
  const accept = request.headers.get("accept") ?? "";
  if (!accept.includes("application/json")) {
    let target = "/";
    try {
      const url = new URL(pageUrl, request.url);
      if (url.origin === new URL(request.url).origin) {
        target = url.pathname;
      }
    } catch {
      /* no usable referer — fall back to "/" */
    }
    return new Response(null, {
      status: 303,
      headers: { Location: `${target}?submitted=1` },
    });
  }

  return json({ ok: true });
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
