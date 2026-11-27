/**
 * Runtime secrets resolver.
 *
 * Reads from Vite's env (`import.meta.env`, populated from `.env`) and then
 * `process.env`. `getEnv` is async on purpose: serverless runtimes expose
 * secrets through an async/virtual module, so switching host later (see the
 * Cloudflare note below) won't require touching any call site.
 *
 * Usage:  const token = await getEnv("SANITY_API_READ_TOKEN")
 *
 * NOTE (Cloudflare): the Workers runtime serves secrets from the
 * `cloudflare:workers` virtual module instead — resolve it inside
 * `loadRuntimeEnv()` when/if the project moves to that adapter.
 */

async function loadRuntimeEnv(): Promise<Record<string, unknown> | undefined> {
  // Placeholder for host-specific runtime env (e.g. Cloudflare's
  // `import { env } from "cloudflare:workers"`). Node needs nothing here.
  return undefined;
}

function fromStaticSources(key: string): string | undefined {
  const fromVite = (import.meta.env as Record<string, unknown> | undefined)?.[key];
  if (typeof fromVite === "string" && fromVite) return fromVite;

  const proc = (globalThis as { process?: { env?: Record<string, string> } }).process;
  const fromProcess = proc?.env?.[key];
  if (typeof fromProcess === "string" && fromProcess) return fromProcess;

  return undefined;
}

/** Resolve a secret. Use inside pages and endpoints. */
export async function getEnv(key: string): Promise<string | undefined> {
  const runtime = await loadRuntimeEnv();
  const fromRuntime = runtime?.[key];
  if (typeof fromRuntime === "string" && fromRuntime) return fromRuntime;
  return fromStaticSources(key);
}

/** Sync variant for module scope / build-time contexts. */
export function getEnvSync(key: string): string | undefined {
  return fromStaticSources(key);
}
