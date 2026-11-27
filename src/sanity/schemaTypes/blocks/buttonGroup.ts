import { defineArrayMember, defineField, defineType } from "sanity";
import StackCompactIcon from "@sanity/icons/Stack";

export const buttonGroup = defineType({
  name: "buttonGroup",
  title: "Button Group",
  type: "object",
  icon: StackCompactIcon,
  fields: [
    defineField({
      name: "buttons",
      title: "Buttons",
      type: "array",
      of: [defineArrayMember({ type: "button" })],
      validation: (rule) => rule.min(1),
    }),
  ],
  preview: {
    select: { buttons: "buttons" },
    prepare: ({ buttons }) => ({
      title: "Button Group",
      subtitle: `${buttons?.length ?? 0} button(s)`,
    }),
  },
});
