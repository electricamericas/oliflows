import { defineField, defineType } from "sanity";
import MasterDetailIcon from "@sanity/icons/MasterDetail";

import { blockMembers } from "../shared/blocks";

/** Named vertical-padding steps. "Page top" reserves room for a fixed nav, so
 *  it only applies to the TOP edge — the bottom list omits it. */
const PADDING_TOP = [
  { title: "None", value: "none" },
  { title: "Even", value: "even" },
  { title: "Small", value: "small" },
  { title: "Medium", value: "medium" },
  { title: "Large", value: "large" },
  { title: "Page top", value: "pageTop" },
];
const PADDING_BOTTOM = PADDING_TOP.filter((o) => o.value !== "pageTop");

const GAP_OPTIONS = [
  { title: "XS", value: "xs" },
  { title: "SM", value: "sm" },
  { title: "MD", value: "md" },
  { title: "LG", value: "lg" },
  { title: "XL", value: "xl" },
  { title: "2XL", value: "2xl" },
];

export const section = defineType({
  name: "section",
  title: "Section",
  type: "object",
  icon: MasterDetailIcon,
  groups: [
    { name: "content", title: "Content" },
    { name: "styles", title: "Styles" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Internal name",
      type: "string",
      group: "content",
      initialValue: "Section",
      description: "Only shown in the Studio, to help you find this section.",
    }),
    defineField({
      name: "content",
      title: "Content",
      type: "array",
      of: blockMembers(),
      group: "content",
    }),

    // THEME — cascades colors to every child (buttons, cards, text).
    // Maps to Lumos `.u-theme-{value}`.
    defineField({
      name: "theme",
      title: "Theme",
      type: "string",
      group: "styles",
      initialValue: "light",
      description: "Themes cascade to every child block.",
      options: {
        list: [
          { title: "Light", value: "light" },
          { title: "Dark", value: "dark" },
          { title: "Brand", value: "brand" },
        ],
      },
    }),

    // CONTAINER width — maps to Lumos `.u-container` / `-small` / `-full`.
    defineField({
      name: "container",
      title: "Container width",
      type: "string",
      group: "styles",
      initialValue: "main",
      options: {
        list: [
          { title: "Small", value: "small" },
          { title: "Main", value: "main" },
          { title: "Full", value: "full" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),

    // SPACING
    defineField({
      name: "paddingTop",
      title: "Padding top",
      type: "string",
      group: "styles",
      initialValue: "medium",
      options: { list: PADDING_TOP },
    }),
    defineField({
      name: "paddingBottom",
      title: "Padding bottom",
      type: "string",
      group: "styles",
      initialValue: "medium",
      options: { list: PADDING_BOTTOM },
    }),
    defineField({
      name: "contentAlign",
      title: "Horizontal alignment",
      type: "string",
      group: "styles",
      initialValue: "start",
      options: {
        list: [
          { title: "Left", value: "start" },
          { title: "Center", value: "center" },
          { title: "Right", value: "end" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "gap",
      title: "Gap between blocks",
      type: "string",
      group: "styles",
      initialValue: "md",
      options: { list: GAP_OPTIONS },
    }),

    // LAYOUT
    defineField({
      name: "fullHeight",
      title: "Full viewport height",
      type: "boolean",
      group: "styles",
      description: "Great for hero sections.",
      initialValue: false,
    }),

    // BACKGROUND
    defineField({
      name: "backgroundImage",
      title: "Background image",
      type: "image",
      group: "styles",
      options: { hotspot: true },
    }),
    defineField({
      name: "overlayOpacity",
      title: "Overlay opacity (%)",
      type: "number",
      group: "styles",
      initialValue: 0,
      description: "Darkens the background image so text stays readable.",
      hidden: ({ parent }) => !parent?.backgroundImage?.asset,
      validation: (rule) => rule.min(0).max(100),
    }),
  ],
  preview: {
    select: { name: "name", theme: "theme", content: "content" },
    prepare: ({ name, theme, content }) => ({
      title: name || "Section",
      subtitle: `Section · ${theme ?? "light"} · ${content?.length ?? 0} block(s)`,
    }),
  },
});
