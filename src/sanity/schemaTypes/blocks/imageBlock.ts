import { defineField, defineType } from "sanity";
import ImageIcon from "@sanity/icons/Image";

export const imageBlock = defineType({
  name: "imageBlock",
  title: "Image",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe the image for screen readers and SEO.",
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
    }),
  ],
  preview: {
    select: { media: "image", title: "alt" },
    prepare: ({ media, title }) => ({
      title: title || "Image",
      subtitle: "Image",
      media,
    }),
  },
});
