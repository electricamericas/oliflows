import { defineField, defineType } from "sanity";
import LaunchIcon from "@sanity/icons/Launch";

export const button = defineType({
  name: "button",
  title: "Button",
  type: "object",
  icon: LaunchIcon,
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "link",
      title: "Link",
      type: "link",
    }),
    defineField({
      name: "variant",
      title: "Variant",
      type: "string",
      initialValue: "primary",
      options: {
        list: [
          { title: "Primary", value: "primary" },
          { title: "Secondary", value: "secondary" },
          { title: "Text link", value: "link" },
        ],
      },
    }),
  ],
  preview: {
    select: { title: "label", variant: "variant" },
    prepare: ({ title, variant }) => ({
      title: title || "Button",
      subtitle: `Button · ${variant || "primary"}`,
    }),
  },
});
