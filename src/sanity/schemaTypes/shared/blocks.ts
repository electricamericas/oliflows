import { defineArrayMember } from "sanity";

/**
 * The palette of building blocks that can be dropped into a SECTION. This is
 * what makes a section composable from scratch. Add a new block by creating its
 * schema + Astro component, then listing it here.
 */
export function blockMembers() {
  return [
    defineArrayMember({ type: "eyebrow" }),
    defineArrayMember({ type: "heading" }),
    defineArrayMember({ type: "paragraph" }),
    defineArrayMember({ type: "richText" }),
    defineArrayMember({ type: "button" }),
    defineArrayMember({ type: "buttonGroup" }),
    defineArrayMember({ type: "imageBlock" }),
    defineArrayMember({ type: "card" }),
    defineArrayMember({ type: "grid" }),
    defineArrayMember({ type: "accordion" }),
    defineArrayMember({ type: "tabs" }),
    defineArrayMember({ type: "slider" }),
    defineArrayMember({ type: "formBlock" }),
  ];
}

/** Blocks allowed inside a CARD — a small prose/media stack, no nested grids. */
export function cardMembers() {
  return [
    defineArrayMember({ type: "eyebrow" }),
    defineArrayMember({ type: "heading" }),
    defineArrayMember({ type: "paragraph" }),
    defineArrayMember({ type: "button" }),
    defineArrayMember({ type: "buttonGroup" }),
    defineArrayMember({ type: "imageBlock" }),
  ];
}

/** Blocks allowed inside a GRID cell — cards and images laid out in a track. */
export function gridMembers() {
  return [
    defineArrayMember({ type: "card" }),
    defineArrayMember({ type: "imageBlock" }),
  ];
}
