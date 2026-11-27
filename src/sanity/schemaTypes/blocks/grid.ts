import { defineField, defineType } from "sanity";
import ThLargeIcon from "@sanity/icons/ThLarge";

import { gridMembers } from "../shared/blocks";

export const grid = defineType({
  name: "grid",
  title: "Grid",
  type: "object",
  icon: ThLargeIcon,
  fields: [
    defineField({
      name: "columns",
      title: "Columns",
      type: "number",
      initialValue: 3,
      description: "Collapses to fewer columns on small screens automatically.",
      options: {
        list: [
          { title: "2", value: 2 },
          { title: "3", value: 3 },
          { title: "4", value: 4 },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "items",
      title: "Items",
      type: "array",
      of: gridMembers(),
    }),
  ],
  preview: {
    select: { columns: "columns", items: "items" },
    prepare: ({ columns, items }) => ({
      title: "Grid",
      subtitle: `${columns ?? 3} cols · ${items?.length ?? 0} item(s)`,
    }),
  },
});
