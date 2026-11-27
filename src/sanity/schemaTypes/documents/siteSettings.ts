import { defineArrayMember, defineField, defineType } from "sanity";
import CogIcon from "@sanity/icons/Cog";

/** A leaf link used inside dropdowns / mega columns. */
const navLink = defineArrayMember({
  type: "object",
  name: "navLink",
  fields: [
    { name: "label", type: "string", title: "Label" },
    { name: "href", type: "string", title: "URL" },
    { name: "description", type: "string", title: "Description (mega only)" },
  ],
  preview: { select: { title: "label", subtitle: "href" } },
});

const simpleLink = defineArrayMember({
  type: "object",
  name: "footerLink",
  fields: [
    { name: "label", type: "string", title: "Label" },
    { name: "href", type: "string", title: "URL" },
  ],
  preview: { select: { title: "label", subtitle: "href" } },
});

/** Global, site-wide content: brand, header nav and footer. A singleton. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "general", title: "General", default: true },
    { name: "header", title: "Header" },
    { name: "footer", title: "Footer" },
  ],
  fields: [
    // --- General ---
    defineField({ name: "siteName", title: "Site name", type: "string", group: "general" }),
    defineField({ name: "logo", title: "Logo", type: "image", group: "general" }),
    defineField({
      name: "lang",
      title: "Language code",
      type: "string",
      group: "general",
      initialValue: "es",
      description: 'Used for <html lang="…"> — e.g. es, en, fr, ca.',
    }),

    // --- Header nav ---
    defineField({
      name: "nav",
      title: "Header navigation",
      type: "array",
      group: "header",
      of: [
        defineArrayMember({
          type: "object",
          name: "navItem",
          fields: [
            defineField({ name: "label", title: "Label", type: "string", validation: (r) => r.required() }),
            defineField({
              name: "kind",
              title: "Type",
              type: "string",
              initialValue: "link",
              options: {
                list: [
                  { title: "Simple link", value: "link" },
                  { title: "Dropdown", value: "dropdown" },
                  { title: "Mega menu", value: "mega" },
                ],
                layout: "radio",
                direction: "horizontal",
              },
            }),
            // kind = link
            defineField({
              name: "href",
              title: "URL",
              type: "string",
              hidden: ({ parent }) => parent?.kind !== "link",
            }),
            // kind = dropdown
            defineField({
              name: "children",
              title: "Dropdown links",
              type: "array",
              of: [navLink],
              hidden: ({ parent }) => parent?.kind !== "dropdown",
            }),
            // kind = mega
            defineField({
              name: "columns",
              title: "Mega columns",
              type: "array",
              hidden: ({ parent }) => parent?.kind !== "mega",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "navColumn",
                  fields: [{ name: "links", title: "Links", type: "array", of: [navLink] }],
                  preview: {
                    select: { links: "links" },
                    prepare: ({ links }) => ({ title: `Column (${links?.length ?? 0})` }),
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "kind" },
          },
        }),
      ],
    }),
    defineField({
      name: "navButtons",
      title: "Header buttons (CTA)",
      type: "array",
      group: "header",
      of: [
        defineArrayMember({
          type: "object",
          name: "navButton",
          fields: [
            { name: "label", type: "string", title: "Label" },
            { name: "href", type: "string", title: "URL" },
            defineField({
              name: "variant",
              title: "Variant",
              type: "string",
              initialValue: "secondary",
              options: {
                list: [
                  { title: "Primary", value: "primary" },
                  { title: "Secondary", value: "secondary" },
                ],
              },
            }),
          ],
          preview: { select: { title: "label", subtitle: "variant" } },
        }),
      ],
    }),
    defineField({ name: "showSearch", title: "Show search", type: "boolean", group: "header", initialValue: true }),
    defineField({ name: "showLocale", title: "Show locale switcher", type: "boolean", group: "header", initialValue: true }),

    // --- Footer ---
    defineField({
      name: "footer",
      title: "Footer",
      type: "object",
      group: "footer",
      fields: [
        { name: "tagline", title: "Tagline", type: "string" },
        { name: "socialTitle", title: "Social heading", type: "string", initialValue: "Follow us" },
        defineField({
          name: "groups",
          title: "Link columns",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "footerGroup",
              fields: [
                { name: "title", title: "Title", type: "string" },
                { name: "links", title: "Links", type: "array", of: [simpleLink] },
              ],
              preview: { select: { title: "title", links: "links" }, prepare: ({ title, links }) => ({ title, subtitle: `${links?.length ?? 0} link(s)` }) },
            }),
          ],
        }),
        defineField({
          name: "social",
          title: "Social links",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "socialLink",
              fields: [
                defineField({
                  name: "platform",
                  title: "Platform",
                  type: "string",
                  options: {
                    list: [
                      { title: "Facebook", value: "facebook" },
                      { title: "Instagram", value: "instagram" },
                      { title: "LinkedIn", value: "linkedin" },
                      { title: "YouTube", value: "youtube" },
                      { title: "X", value: "x" },
                    ],
                  },
                }),
                { name: "href", title: "URL", type: "string" },
              ],
              preview: { select: { title: "platform", subtitle: "href" } },
            }),
          ],
        }),
        { name: "bottomText", title: "Copyright text", type: "string" },
        defineField({ name: "bottomLinks", title: "Bottom links", type: "array", of: [simpleLink] }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: "Site settings" }),
  },
});
