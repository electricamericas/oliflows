import { defineArrayMember, defineField, defineType } from "sanity";

export const slider = defineType({
  name: "slider",
  title: "Slider",
  type: "object",
  fields: [
    defineField({
      name: "slides",
      title: "Slides",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "slide",
          fields: [
            defineField({
              name: "image",
              title: "Image",
              type: "image",
              options: { hotspot: true },
            }),
            defineField({ name: "alt", title: "Alt text", type: "string" }),
            defineField({ name: "title", title: "Title", type: "string" }),
            defineField({ name: "text", title: "Text", type: "text", rows: 2 }),
            defineField({ name: "link", title: "Link", type: "link" }),
          ],
          preview: { select: { title: "title", media: "image" } },
        }),
      ],
      validation: (rule) => rule.min(1),
    }),
    defineField({
      name: "autoplay",
      title: "Autoplay",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "loop",
      title: "Loop",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: { slides: "slides" },
    prepare: ({ slides }) => ({
      title: "Slider",
      subtitle: `${slides?.length ?? 0} slide(s)`,
    }),
  },
});
