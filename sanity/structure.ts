import type {StructureResolver} from "sanity/structure";
import {CogIcon} from "@sanity/icons/Cog";
import {UsersIcon} from "@sanity/icons/Users";
import {POST_TYPES} from "./schemaTypes/documents";

export const structure: StructureResolver = (S) =>
    S.list()
        .title("Kafle Samaaj")
        .items([
            S.listItem()
                .title("Site settings")
                .icon(CogIcon)
                .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
            S.divider(),
            ...POST_TYPES.map((t) =>
                S.listItem()
                    .title(t.title)
                    .schemaType("post")
                    .child(
                        S.documentList()
                            .title(t.title)
                            .schemaType("post")
                            .filter('_type == "post" && postType == $type')
                            .params({type: t.value})
                            .defaultOrdering([{field: "publishedAt", direction: "desc"}])
                            .initialValueTemplates([S.initialValueTemplateItem("post-by-type", {postType: t.value})]),
                    ),
            ),
            S.documentTypeListItem("page"),
            S.documentTypeListItem("publication"),
            S.listItem()
                .title("Banshawali versions")
                .schemaType("banshawaliVersion")
                .child(S.documentTypeList("banshawaliVersion").title("Banshawali versions").defaultOrdering([{field: "publishedAt", direction: "desc"}])),
            S.documentTypeListItem("album"),
            S.divider(),
            // People, committees and posts live in Banshabali; the CMS only adds website extras.
            S.listItem()
                .title("Committees & members")
                .icon(UsersIcon)
                .child(
                    S.list()
                        .title("Committees & members")
                        .items([
                            S.listItem()
                                .title("Which committee and posts each page shows")
                                .icon(CogIcon)
                                .child(S.document().schemaType("siteSettings").documentId("siteSettings").title("Site settings")),
                            S.listItem()
                                .title("Person: website extras")
                                .schemaType("personProfile")
                                .child(S.documentTypeList("personProfile").title("Person: website extras")),
                        ]),
                ),
        ]);
