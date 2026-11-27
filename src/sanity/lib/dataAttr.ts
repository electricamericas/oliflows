import { createDataAttribute } from "@sanity/visual-editing";

const config = {
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID,
  dataset: import.meta.env.PUBLIC_SANITY_DATASET,
  baseUrl: "/studio",
};

/**
 * Builds the `data-sanity` attribute that turns an element into a click-to-edit
 * target in Presentation. Text is already editable via stega; use this to make
 * whole wrappers (a section, a card) selectable too.
 *
 * `path` is a GROQ path to the field, e.g. `sections[_key=="abc"]`.
 */
export function dataAttr(id: string, type: string, path: string): string {
  return createDataAttribute({ ...config, id, type, path }).toString();
}

/** Appends an array-item selector to a path. */
export function keyed(path: string, key: string): string {
  return `${path}[_key=="${key}"]`;
}
