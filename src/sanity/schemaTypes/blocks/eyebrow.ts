import { defineField, defineType } from "sanity";
import TagIcon from "@sanity/icons/Tag";

export const eyebrow = defineType({
  name: "eyebrow",
  title: "Eyebrow",
  type: "object",
  icon: TagIcon,
  fields: [
    defineField({
      name: "text",
      title: "Text",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "text" },
    prepare: ({ title }) => ({ title: title || "Eyebrow", subtitle: "Eyebrow" }),
  },
});
