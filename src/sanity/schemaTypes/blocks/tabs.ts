import { defineArrayMember, defineField, defineType } from "sanity";

export const tabs = defineType({
  name: "tabs",
  title: "Tabs",
  type: "object",
  fields: [
    defineField({
      name: "tabs",
      title: "Tabs",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "tabItem",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "content",
              title: "Content",
              type: "array",
              of: [defineArrayMember({ type: "block" })],
            }),
          ],
          preview: { select: { title: "label" } },
        }),
      ],
      validation: (rule) => rule.min(1),
    }),
  ],
  preview: {
    select: { tabs: "tabs" },
    prepare: ({ tabs }) => ({
      title: "Tabs",
      subtitle: `${tabs?.length ?? 0} tab(s)`,
    }),
  },
});
