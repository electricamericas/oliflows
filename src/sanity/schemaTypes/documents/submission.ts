import { defineField, defineType } from "sanity";
import EnvelopeIcon from "@sanity/icons/Envelope";

/**
 * A form submission, written by /api/form from the website. Read-only in the
 * Studio (the client reads them; nobody types them by hand).
 */
export const submission = defineType({
  name: "submission",
  title: "Form submissions",
  type: "document",
  icon: EnvelopeIcon,
  readOnly: true,
  fields: [
    defineField({ name: "formName", title: "Form", type: "string" }),
    defineField({ name: "name", title: "Name", type: "string" }),
    defineField({ name: "email", title: "Email", type: "string" }),
    defineField({ name: "subject", title: "Subject", type: "string" }),
    defineField({ name: "message", title: "Message", type: "text", rows: 5 }),
    defineField({
      name: "fields",
      title: "All fields",
      description: "Every submitted field, including custom ones.",
      type: "array",
      of: [
        {
          type: "object",
          name: "field",
          fields: [
            { name: "key", type: "string", title: "Field" },
            { name: "value", type: "text", rows: 2, title: "Value" },
          ],
          preview: { select: { title: "key", subtitle: "value" } },
        },
      ],
    }),
    defineField({ name: "submittedAt", title: "Submitted at", type: "datetime" }),
    defineField({ name: "pageUrl", title: "Sent from", type: "string" }),
  ],
  orderings: [
    {
      title: "Newest first",
      name: "submittedAtDesc",
      by: [{ field: "submittedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "name", subtitle: "email", date: "submittedAt" },
    prepare: ({ title, subtitle, date }) => ({
      title: title || subtitle || "Submission",
      subtitle: [subtitle, date ? new Date(date).toLocaleString() : null]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});
