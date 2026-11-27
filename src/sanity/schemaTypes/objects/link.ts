import { defineField, defineType } from "sanity";

/**
 * A link target. Keep it simple: an href string covers most migrated Webflow
 * pages. To wire internal references later, add a `reference` field to a page
 * and resolve its slug in the GROQ projection.
 */
export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({
      name: "href",
      title: "URL",
      type: "string",
      description: "Absolute (https://…) or relative (/about) URL.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "newTab",
      title: "Open in new tab",
      type: "boolean",
      initialValue: false,
    }),
  ],
});
