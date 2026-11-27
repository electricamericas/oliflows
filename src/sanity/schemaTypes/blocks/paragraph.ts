import { defineField, defineType } from "sanity";
import TextIcon from "@sanity/icons/Text";

export const paragraph = defineType({
  name: "paragraph",
  title: "Paragraph",
  type: "object",
  icon: TextIcon,
  fields: [
    defineField({
      name: "text",
      title: "Text",
      type: "text",
      rows: 4,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { title: "text" },
    prepare: ({ title }) => ({
      title: title || "Paragraph",
      subtitle: "Paragraph",
    }),
  },
});
