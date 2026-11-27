/// <reference types="astro/client" />
/// <reference types="@sanity/astro/module" />

type CloudflareEnv = {
  SANITY_API_READ_TOKEN?: string;
  SANITY_API_WRITE_TOKEN?: string;
  RESEND_API_KEY?: string;
  FORM_FROM_EMAIL?: string;
  FORM_NOTIFY_EMAIL?: string;
  [key: string]: unknown;
};

declare namespace App {
  interface Locals {
    runtime?: {
      env?: CloudflareEnv;
      [key: string]: unknown;
    };
  }
}

interface ImportMetaEnv {
  readonly PUBLIC_SANITY_PROJECT_ID: string;
  readonly PUBLIC_SANITY_DATASET: string;
  readonly PUBLIC_SANITY_API_VERSION: string;
  /** Viewer token. Only needed for draft-mode / Visual Editing. Server-only. */
  readonly SANITY_API_READ_TOKEN: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
