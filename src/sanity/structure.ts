import type { StructureResolver } from "sanity/structure";

/** Pages listed normally; Site settings pinned as a singleton at the top. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(
          S.document().schemaType("siteSettings").documentId("siteSettings"),
        ),
      S.divider(),
      S.documentTypeListItem("page").title("Pages"),
      S.divider(),
      // Newest submissions first — this is the client's inbox.
      S.listItem()
        .title("Form submissions")
        .child(
          S.documentTypeList("submission")
            .title("Form submissions")
            .defaultOrdering([{ field: "submittedAt", direction: "desc" }]),
        ),
    ]);
