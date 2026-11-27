import { defineArrayMember, defineField, defineType } from "sanity";
import EnvelopeIcon from "@sanity/icons/Envelope";

/** Field types an editor can pick. `tel` renders as a text input + tel autofill. */
const FIELD_TYPES = [
  { title: "Text", value: "text" },
  { title: "Email", value: "email" },
  { title: "Phone", value: "tel" },
  { title: "Long text (textarea)", value: "textarea" },
  { title: "Dropdown (select)", value: "select" },
  { title: "Checkboxes", value: "checkbox" },
] as const;

/** Types whose "Options" list is meaningful. */
const OPTION_TYPES = ["select", "checkbox"];

const parentType = (parent: unknown): string | undefined =>
  (parent as { type?: string } | undefined)?.type;

const needsOptions = (parent: unknown) =>
  OPTION_TYPES.includes(parentType(parent) ?? "");

/**
 * FORM block — drops the Lumos form component into any section, so a contact
 * page can be composed entirely in the Studio.
 *
 * The rendered form posts to `/api/form`, which stores the submission in Sanity
 * (Studio ▸ Form submissions) and sends the notification + auto-reply emails.
 * That endpoint reads the field names `name`, `email`, `subject` and `message`
 * (lowercase) as first-class fields — hence the guidance on the "Field name".
 */
export const formBlock = defineType({
  name: "formBlock",
  title: "Form",
  type: "object",
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: "legend",
      title: "Title (legend)",
      type: "string",
      description: "Heading shown above the fields. Leave empty for no title.",
      initialValue: "Contact Details",
    }),
    defineField({
      name: "submitLabel",
      title: "Submit button label",
      type: "string",
      initialValue: "Submit",
    }),
    defineField({
      name: "successMessage",
      title: "Success message",
      type: "text",
      rows: 2,
      description: "Shown instead of the form once it has been sent.",
      initialValue: "Thank you! Your submission has been received!",
    }),
    defineField({
      name: "errorMessage",
      title: "Error message",
      type: "text",
      rows: 2,
      description: "Shown if the submission could not be sent.",
      initialValue: "Oops! Something went wrong while submitting the form.",
    }),
    defineField({
      name: "fields",
      title: "Fields",
      type: "array",
      description:
        "The fields of the form, in order. An email field named “email” is required for the submission to be accepted.",
      of: [
        defineArrayMember({
          type: "object",
          name: "formField",
          title: "Field",
          fields: [
            defineField({
              name: "type",
              title: "Type",
              type: "string",
              initialValue: "text",
              options: { list: FIELD_TYPES.map((t) => ({ ...t })) },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              description: "Visible text above the field.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "name",
              title: "Field name",
              type: "string",
              description:
                "Technical name sent with the submission. Use the lowercase names “name”, “email”, “subject” and “message” for those standard fields — they are stored and emailed as first-class data. Any other field is still saved. Lowercase letters, numbers, - and _ only.",
              validation: (rule) =>
                rule
                  .required()
                  .regex(/^[a-z0-9_-]+$/, {
                    name: "lowercase name",
                    invert: false,
                  }),
            }),
            defineField({
              name: "required",
              title: "Required",
              type: "boolean",
              initialValue: false,
            }),
            defineField({
              name: "placeholder",
              title: "Placeholder",
              type: "string",
              description: "Hint text shown inside the empty field.",
              hidden: ({ parent }) => needsOptions(parent),
            }),
            defineField({
              name: "options",
              title: "Options",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              description:
                "One entry per choice. For a dropdown, the first entry acts as the placeholder (e.g. “Select one…”).",
              hidden: ({ parent }) => !needsOptions(parent),
              validation: (rule) =>
                rule.custom((value, context) => {
                  if (!needsOptions(context.parent)) return true;
                  return Array.isArray(value) && value.length > 0
                    ? true
                    : "Add at least one option for dropdown / checkbox fields.";
                }),
            }),
          ],
          preview: {
            select: { title: "label", name: "name", type: "type" },
            prepare: ({ title, name, type }) => ({
              title: title || name || "Field",
              subtitle: [type || "text", name && `name: ${name}`]
                .filter(Boolean)
                .join(" · "),
            }),
          },
        }),
      ],
      validation: (rule) => rule.min(1),
      initialValue: [
        {
          _type: "formField",
          _key: "fname",
          type: "text",
          label: "Name",
          name: "name",
          required: true,
          placeholder: "Your name",
        },
        {
          _type: "formField",
          _key: "femail",
          type: "email",
          label: "Email Address",
          name: "email",
          required: true,
          placeholder: "email@company.com",
        },
        {
          _type: "formField",
          _key: "fsubject",
          type: "text",
          label: "Subject",
          name: "subject",
          required: false,
          placeholder: "What is this about?",
        },
        {
          _type: "formField",
          _key: "fmessage",
          type: "textarea",
          label: "Message",
          name: "message",
          required: true,
          placeholder: "Your message",
        },
      ],
    }),
  ],
  preview: {
    select: { legend: "legend", fields: "fields" },
    prepare: ({ legend, fields }) => ({
      title: legend || "Form",
      subtitle: `Form · ${Array.isArray(fields) ? fields.length : 0} field(s)`,
    }),
  },
});
