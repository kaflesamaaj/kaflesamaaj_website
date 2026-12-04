import type {SchemaTypeDefinition} from "sanity";
import {blockContent, localeBlockContent, localeImage, localeString, localeText} from "./locale";
import {album, banshawaliVersion, page, personProfile, post, publication, siteSettings} from "./documents";

export const schemaTypes: SchemaTypeDefinition[] = [
    // building blocks
    localeString,
    localeText,
    blockContent,
    localeBlockContent,
    localeImage,
    // documents
    siteSettings,
    page,
    post,
    publication,
    banshawaliVersion,
    personProfile,
    album,
];

/** Document types that exist exactly once. */
export const SINGLETONS = new Set(["siteSettings"]);
