import { defineField, defineType } from "sanity";
import HeadingIcon from "@sanity/icons/BlockElement";

export const heading = defineType({
  name: "heading",
  title: "Heading",
  type: "object",
  icon: HeadingIcon,
  fields: [
    defineField({
      name: "text",
      title: "Text",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required(),
    }),
    // Semantic tag — decoupled from visual size for correct document outline.
    defineField({
      name: "level",
      title: "Heading level (SEO)",
      type: "string",
      initialValue: "h2",
      description: "Controls the HTML tag. Use one h1 per page.",
      options: {
        list: [
          { title: "H1", value: "h1" },
          { title: "H2", value: "h2" },
          { title: "H3", value: "h3" },
          { title: "H4", value: "h4" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    // Visual size — maps to Lumos `.u-text-style-{value}` (decoupled from level).
    defineField({
      name: "size",
      title: "Visual size",
      type: "string",
      initialValue: "h2",
      options: {
        list: [
          { title: "Display", value: "display" },
          { title: "H1", value: "h1" },
          { title: "H2", value: "h2" },
          { title: "H3", value: "h3" },
          { title: "H4", value: "h4" },
          { title: "H5", value: "h5" },
          { title: "H6", value: "h6" },
          { title: "Large", value: "large" },
          { title: "Main", value: "main" },
          { title: "Small", value: "small" },
        ],
      },
    }),
  ],
  preview: {
    select: { title: "text", level: "level" },
    prepare: ({ title, level }) => ({
      title: title || "Heading",
      subtitle: `Heading · ${(level || "h2").toUpperCase()}`,
    }),
  },
});
