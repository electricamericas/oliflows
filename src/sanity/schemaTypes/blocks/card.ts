import { defineField, defineType } from "sanity";
import BlockIcon from "@sanity/icons/BlockElement";

import { cardMembers } from "../shared/blocks";

export const card = defineType({
  name: "card",
  title: "Card",
  type: "object",
  icon: BlockIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "styles", title: "Styles" },
  ],
  fields: [
    // --- Simple mode: title + text + image, like the Lumos card_primary ---
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
    }),
    defineField({
      name: "text",
      title: "Text",
      type: "text",
      rows: 3,
      group: "content",
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      group: "content",
    }),
    defineField({
      name: "alt",
      title: "Image alt text",
      type: "string",
      group: "content",
      hidden: ({ parent }) => !parent?.image?.asset,
    }),
    defineField({
      name: "link",
      title: "Link (makes the whole card clickable)",
      type: "link",
      group: "content",
    }),

    // --- Advanced mode: compose the card body from blocks ---
    defineField({
      name: "content",
      title: "Custom content (advanced)",
      type: "array",
      of: cardMembers(),
      group: "content",
      description:
        "Leave empty to use Title / Text / Image above. Add blocks here to build the card body yourself instead.",
    }),

    // --- Layout — maps to the Lumos card-type variants ---
    defineField({
      name: "variant",
      title: "Layout",
      type: "string",
      group: "styles",
      initialValue: "default",
      options: {
        list: [
          { title: "Default", value: "default" },
          { title: "Stacked", value: "stacked" },
          { title: "Cover (text over image)", value: "cover" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
  ],
  preview: {
    select: {
      title: "title",
      media: "image",
      variant: "variant",
      content: "content",
    },
    prepare: ({ title, media, variant, content }) => ({
      title: title || "Card",
      subtitle: content?.length
        ? `Custom · ${content.length} block(s)`
        : `Card · ${variant ?? "default"}`,
      media,
    }),
  },
});
