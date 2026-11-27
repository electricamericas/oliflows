import { defineArrayMember, defineField, defineType } from "sanity";
import DocumentTextIcon from "@sanity/icons/DocumentText";

/** Formatted prose (Portable Text): headings, lists, links, bold/italic. */
export const richText = defineType({
  name: "richText",
  title: "Rich text",
  type: "object",
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: "content",
      title: "Content",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "H2", value: "h2" },
            { title: "H3", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullet", value: "bullet" },
            { title: "Numbered", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
            ],
            annotations: [
              {
                name: "link",
                type: "object",
                title: "Link",
                fields: [
                  { name: "href", type: "url", title: "URL" },
                  { name: "newTab", type: "boolean", title: "Open in new tab" },
                ],
              },
            ],
          },
        }),
      ],
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { content: "content" },
    prepare: ({ content }) => {
      const first = Array.isArray(content)
        ? content.find((b) => b?._type === "block")
        : undefined;
      const text = first?.children?.map((c: { text?: string }) => c.text).join("");
      return { title: text || "Rich text", subtitle: "Rich text" };
    },
  },
});
