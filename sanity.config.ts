"use client";

/**
 * Sanity Studio, mounted inside this Next.js app at /studio.
 * Access is gated by proxy.ts (CMS_USERS in .env) before Sanity's own login.
 */
import {defineConfig} from "sanity";
import {structureTool} from "sanity/structure";
import {visionTool} from "@sanity/vision";
import {apiVersion, dataset, projectId} from "./sanity/env";
import {schemaTypes, SINGLETONS} from "./sanity/schemaTypes";
import {structure} from "./sanity/structure";
import {StudioNavbar} from "./sanity/components/StudioNavbar";

export default defineConfig({
    name: "kaflesamaaj",
    title: "Kafle Samaaj CMS",
    basePath: "/studio",
    projectId: projectId || "missing-project-id",
    dataset,
    schema: {
        types: schemaTypes,
        // Singletons can't be created from the "new document" menu
        templates: (templates) => [
            ...templates.filter(({schemaType}) => !SINGLETONS.has(schemaType)),
            // "New" inside the News / Notices / Articles lists pre-selects the type
            {id: "post-by-type", title: "Post of type", schemaType: "post", parameters: [{name: "postType", type: "string"}], value: (p: {postType: string}) => ({postType: p.postType})},
        ],
    },
    document: {
        // Singletons can't be duplicated or deleted
        actions: (actions, {schemaType}) =>
            SINGLETONS.has(schemaType) ? actions.filter(({action}) => action && ["publish", "discardChanges", "restore"].includes(action)) : actions,
    },
    studio: {components: {navbar: StudioNavbar}},
    plugins: [structureTool({structure}), visionTool({defaultApiVersion: apiVersion})],
});
