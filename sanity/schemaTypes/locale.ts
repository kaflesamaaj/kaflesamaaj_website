import {defineArrayMember, defineField, defineType, type Rule} from "sanity";

/**
 * Field-level translations.
 *
 * Every translatable field is an object with one sub-field per language:
 *   { ne: "…", en: "…" }
 * Nepali (ne) is the default and required. English (en) is optional: when it
 * is left empty the English site shows the Nepali text (with an "available in
 * Nepali" note on long content), so nothing ever renders blank.
 *
 * To add a language later, add it to LANGUAGES and to i18n/routing.ts.
 */
export const LANGUAGES = [
    {id: "ne", title: "नेपाली (Nepali)", isDefault: true},
    {id: "en", title: "English", isDefault: false},
] as const;

const EN_HINT = "Optional. Leave empty to show the Nepali text on the English site.";

function localeFields(type: string, extra: Record<string, unknown> = {}) {
    return LANGUAGES.map((lang) =>
        defineField({
            name: lang.id,
            title: lang.title,
            type,
            description: lang.isDefault ? undefined : EN_HINT,
            ...extra,
        }),
    );
}

export const localeString = defineType({
    name: "localeString",
    title: "Localized text",
    type: "object",
    options: {columns: 1},
    fields: localeFields("string"),
});

export const localeText = defineType({
    name: "localeText",
    title: "Localized long text",
    type: "object",
    options: {columns: 1},
    fields: localeFields("text", {rows: 4}),
});

export const blockContent = defineType({
    name: "blockContent",
    title: "Rich text",
    type: "array",
    of: [
        defineArrayMember({
            type: "block",
            styles: [
                {title: "Normal", value: "normal"},
                {title: "Heading 2", value: "h2"},
                {title: "Heading 3", value: "h3"},
                {title: "Quote", value: "blockquote"},
            ],
            marks: {
                annotations: [
                    {
                        name: "link",
                        type: "object",
                        title: "Link",
                        fields: [{name: "href", type: "url", title: "URL", validation: (r: Rule) => r.uri({allowRelative: true, scheme: ["http", "https", "mailto", "tel"]})}],
                    },
                ],
            },
        }),
        defineArrayMember({
            type: "image",
            options: {hotspot: true},
            fields: [defineField({name: "alt", title: "Alternative text", type: "localeString"})],
        }),
    ],
});

export const localeBlockContent = defineType({
    name: "localeBlockContent",
    title: "Localized rich text",
    type: "object",
    options: {columns: 1},
    fields: localeFields("blockContent"),
});

/** Validation for localized fields: Nepali is mandatory, English is optional. */
export const requireNepali = (rule: Rule) =>
    rule.custom((value: {ne?: unknown} | undefined) => {
        const ne = value?.ne;
        const empty = ne == null || ne === "" || (Array.isArray(ne) && ne.length === 0);
        return empty ? "Nepali (नेपाली) is required" : true;
    });

/** Image with a localized alt text — used everywhere an image appears on the site. */
export const localeImage = defineType({
    name: "localeImage",
    title: "Image",
    type: "image",
    options: {hotspot: true},
    fields: [
        defineField({
            name: "alt",
            title: "Alternative text",
            description: "Describes the image for screen readers and search engines.",
            type: "localeString",
        }),
    ],
});
