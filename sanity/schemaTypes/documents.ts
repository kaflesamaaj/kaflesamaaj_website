import {defineArrayMember, defineField, defineType, type SanityDocument} from "sanity";
import {BookIcon} from "@sanity/icons/Book";
import {CogIcon} from "@sanity/icons/Cog";
import {DocumentIcon} from "@sanity/icons/Document";
import {DocumentTextIcon} from "@sanity/icons/DocumentText";
import {ImagesIcon} from "@sanity/icons/Images";
import {UserIcon} from "@sanity/icons/User";
import {requireNepali} from "./locale";
import {apiVersion} from "../env";
import {pdfWebWarning} from "../lib/pdf-check";
import {viewablePdfUrl} from "../../lib/pdf-url";
import {BanshabaliPersonInput, banshabaliChoice} from "../components/BanshabaliInputs";

const committeeChoice = banshabaliChoice("committees");
const postChoice = banshabaliChoice("posts");

/** Slug source: the English title if it has been translated, otherwise the Nepali one. */
const slugFrom = (field: string) => (doc: SanityDocument) => {
    const value = doc[field] as {ne?: string; en?: string} | undefined;
    return value?.en || value?.ne || "";
};

const slugField = (source = "title") =>
    defineField({
        name: "slug",
        title: "URL slug",
        type: "slug",
        options: {source: slugFrom(source), maxLength: 96},
        validation: (r) => r.required(),
    });

const preview = (field = "title", media?: string) => ({
    select: {ne: `${field}.ne`, en: `${field}.en`, ...(media ? {media} : {})},
    prepare: ({ne, en, media}: {ne?: string; en?: string; media?: unknown}) => ({
        title: ne || en || "Untitled",
        subtitle: en && en !== ne ? en : undefined,
        media: media as never,
    }),
});

export const siteSettings = defineType({
    name: "siteSettings",
    title: "Site settings",
    type: "document",
    icon: CogIcon,
    groups: [
        {name: "general", title: "General", default: true},
        {name: "contact", title: "Contact"},
        {name: "donation", title: "Donation"},
        {name: "people", title: "Committees & members"},
    ],
    fields: [
        defineField({name: "title", title: "Site title", type: "localeString", group: "general", validation: requireNepali}),
        defineField({name: "description", title: "Site description (SEO)", type: "localeText", group: "general", validation: requireNepali}),
        defineField({name: "keywords", title: "SEO keywords", type: "localeString", group: "general"}),
        defineField({name: "ogImage", title: "Default social sharing image", type: "localeImage", group: "general"}),
        defineField({name: "email", title: "Contact email", type: "string", group: "contact", validation: (r) => r.email()}),
        defineField({name: "phones", title: "Contact phone numbers", type: "array", of: [{type: "string"}], group: "contact"}),
        defineField({name: "address", title: "Address", type: "localeString", group: "contact"}),
        defineField({name: "mapUrl", title: "Map link", type: "url", group: "contact"}),
        defineField({name: "facebookUrl", title: "Facebook page", type: "url", group: "contact"}),
        defineField({
            name: "bank",
            title: "Bank account for donations",
            type: "object",
            group: "donation",
            fields: [
                defineField({name: "bankName", title: "Bank", type: "localeString"}),
                defineField({name: "branch", title: "Branch", type: "localeString"}),
                defineField({name: "accountName", title: "Account holder", type: "localeString"}),
                defineField({name: "accountNumber", title: "Account number", type: "string"}),
            ],
        }),
        defineField({name: "donationNote", title: "Donation page text", type: "localeText", group: "donation"}),
        defineField({
            name: "people",
            title: "Committees & members",
            description: "People, committees and posts are managed in Banshabali (पद तथा समिति). These settings choose which of them each page shows.",
            type: "object",
            group: "people",
            options: {collapsible: false},
            fields: [
                defineField({
                    name: "featuredCommittee",
                    title: "Featured committee",
                    description: "Shown on the home page and at the top of Committees. Empty = the central committee.",
                    type: "string",
                    components: {input: committeeChoice},
                }),
                defineField({name: "homeCount", title: "Office bearers on the home page", type: "number", initialValue: 5, validation: (r) => r.min(1).max(20).integer()}),
                defineField({
                    name: "membersPost",
                    title: "Members page lists holders of",
                    description: "Usually आजीवन सदस्य (life-member).",
                    type: "string",
                    initialValue: "life-member",
                    components: {input: postChoice},
                }),
                defineField({
                    name: "foundersPost",
                    title: "Founders page lists holders of",
                    description: "Usually संस्थापक (founder).",
                    type: "string",
                    initialValue: "founder",
                    components: {input: postChoice},
                }),
            ],
        }),
    ],
    preview: {prepare: () => ({title: "Site settings"})},
});

/** Standalone rich-text pages: About, Introduction, History, President's message … */
export const page = defineType({
    name: "page",
    title: "Pages",
    type: "document",
    icon: DocumentIcon,
    fields: [
        defineField({name: "title", title: "Title", type: "localeString", validation: requireNepali}),
        defineField({
            ...slugField(),
            description: "Fixed pages used by the site: about, introduction, history, president-message.",
        }),
        defineField({name: "excerpt", title: "Short summary", type: "localeText"}),
        defineField({name: "mainImage", title: "Main image", type: "localeImage"}),
        defineField({name: "body", title: "Body", type: "localeBlockContent"}),
        defineField({name: "signature", title: "Signed by (name and role)", description: "Only for messages, e.g. the President's message.", type: "localeString"}),
    ],
    preview: preview("title", "mainImage"),
});

export const POST_TYPES = [
    {title: "समाचार / News", value: "news"},
    {title: "सूचना / Notice", value: "notice"},
    {title: "लेख/रचना / Article", value: "article"},
];

export const post = defineType({
    name: "post",
    title: "News, notices & articles",
    type: "document",
    icon: DocumentTextIcon,
    fields: [
        defineField({name: "title", title: "Title", type: "localeString", validation: requireNepali}),
        slugField(),
        defineField({
            name: "postType",
            title: "Type",
            type: "string",
            initialValue: "news",
            options: {layout: "radio", direction: "horizontal", list: POST_TYPES},
            validation: (r) => r.required(),
        }),
        defineField({name: "publishedAt", title: "Published at", type: "datetime", initialValue: () => new Date().toISOString(), validation: (r) => r.required()}),
        defineField({name: "author", title: "Author", type: "string"}),
        defineField({name: "mainImage", title: "Main image", type: "localeImage"}),
        defineField({name: "excerpt", title: "Short summary", type: "localeText"}),
        defineField({name: "body", title: "Body", type: "localeBlockContent"}),
        defineField({
            name: "attachments",
            title: "Attachments (PDF, images …)",
            type: "array",
            of: [
                defineArrayMember({
                    type: "object",
                    name: "attachment",
                    fields: [
                        defineField({name: "title", title: "Title", type: "localeString", validation: requireNepali}),
                        defineField({name: "file", title: "File", type: "file", validation: (r) => r.required()}),
                    ],
                    preview: preview(),
                }),
            ],
        }),
        defineField({name: "seoDescription", title: "SEO description", description: "Falls back to the summary when empty.", type: "localeText"}),
    ],
    orderings: [{title: "Newest first", name: "publishedAtDesc", by: [{field: "publishedAt", direction: "desc"}]}],
    preview: {
        select: {ne: "title.ne", en: "title.en", type: "postType", media: "mainImage"},
        prepare: ({ne, en, type, media}) => ({title: ne || en || "Untitled", subtitle: POST_TYPES.find((t) => t.value === type)?.title, media}),
    },
});

/**
 * Website extras for one person. The person themself (name, photo, posts,
 * committees, tenure) lives in Banshabali and reaches the site through its
 * public API; this document only adds what the website shows on top of that.
 * Create one only when a person needs something extra.
 */
export const personProfile = defineType({
    name: "personProfile",
    title: "Person: website extras",
    type: "document",
    icon: UserIcon,
    fields: [
        defineField({
            name: "person",
            title: "Person in Banshabali",
            description: "Search by name or Banshabali id. Only people who hold a post in Banshabali can be picked.",
            type: "object",
            components: {input: BanshabaliPersonInput},
            fields: [
                defineField({name: "id", title: "Banshabali id", type: "number"}),
                defineField({name: "name", title: "Name in Banshabali", type: "string", readOnly: true}),
            ],
            validation: (r) =>
                r.custom(async (value: {id?: number} | undefined, {document, getClient}) => {
                    if (value?.id == null) return "Pick a person";
                    const base = String(document?._id ?? "").replace(/^drafts\./, "");
                    const taken = await getClient({apiVersion: "2026-11-01"}).fetch<number>(
                        'count(*[_type == "personProfile" && person.id == $id && !(_id in [$base, "drafts." + $base])])',
                        {id: value.id, base},
                    );
                    return taken ? "This person already has a website extras document." : true;
                }),
        }),
        defineField({name: "nameEn", title: "Name in English", description: "Banshabali stores names in Nepali only. Shown on the English site.", type: "string"}),
        defineField({name: "bio", title: "Biography", type: "localeText"}),
        defineField({name: "phone", title: "Public phone", description: "Shown on the website profile. Leave empty to keep it private.", type: "string"}),
        defineField({name: "email", title: "Public email", description: "Shown on the website profile. Leave empty to keep it private.", type: "string", validation: (r) => r.email()}),
    ],
    preview: {
        select: {name: "person.name", en: "nameEn", id: "person.id"},
        prepare: ({name, en, id}) => ({title: name || en || "Pick a person", subtitle: [en, id && `#${id}`].filter(Boolean).join(" · ")}),
    },
});

export const PUBLICATION_CATEGORIES = [
    {title: "विधान / Constitution", value: "constitution"},
    {title: "वंशावली / Banshabali", value: "banshawali"},
    {title: "अभिलेख / Archive", value: "archive"},
    {title: "किम्बदन्ती / Folklore", value: "folklore"},
    {title: "ताम्रपत्र/शिलालेख / Inscriptions", value: "inscription"},
    {title: "स्मारिका / Smarika", value: "smarika"},
    {title: "गोत्रीय छलफल / Gotriya discussion", value: "gotriya"},
    {title: "अन्य / Other", value: "other"},
];

export const publication = defineType({
    name: "publication",
    title: "Publications & documents",
    type: "document",
    icon: BookIcon,
    fields: [
        defineField({name: "title", title: "Title", type: "localeString", validation: requireNepali}),
        slugField(),
        defineField({name: "category", title: "Category", type: "string", options: {list: PUBLICATION_CATEGORIES}, validation: (r) => r.required()}),
        defineField({name: "description", title: "Description", type: "localeText"}),
        defineField({name: "edition", title: "Edition", description: "e.g. प्रथम संस्करण", type: "localeString"}),
        defineField({name: "publishedAt", title: "Published date", type: "date"}),
        defineField({name: "cover", title: "Cover image", type: "localeImage"}),
        defineField({name: "file", title: "File (PDF or image)", type: "file", validation: (r) => r.required()}),
    ],
    orderings: [{title: "Newest first", name: "publishedAtDesc", by: [{field: "publishedAt", direction: "desc"}]}],
    preview: {
        select: {ne: "title.ne", en: "title.en", category: "category", media: "cover"},
        prepare: ({ne, en, category, media}) => ({title: ne || en || "Untitled", subtitle: PUBLICATION_CATEGORIES.find((c) => c.value === category)?.title, media}),
    },
});

/**
 * Downloadable editions of the Banshawali book. The home page offers the
 * newest available one and lists the rest in a menu.
 */
export const banshawaliVersion = defineType({
    name: "banshawaliVersion",
    title: "Banshawali versions",
    type: "document",
    icon: BookIcon,
    fields: [
        defineField({name: "title", title: "Title", description: "e.g. डिजिटल काफ्ले वंशावली", type: "localeString", validation: requireNepali}),
        defineField({name: "description", title: "Description", description: "What is new or different in this version.", type: "localeText"}),
        defineField({
            name: "publishedAt",
            title: "Published date",
            description: "The newest date is offered as the latest version.",
            type: "date",
            initialValue: () => new Date().toISOString().slice(0, 10),
            validation: (r) => r.required(),
        }),
        defineField({
            name: "file",
            title: "PDF",
            description: "Read on the site page by page. Large files should be exported with object streams so they open instantly.",
            type: "file",
            options: {accept: "application/pdf"},
            validation: (r) => [
                r.required(),
                // Warns (doesn't block) when the file would have to be downloaded almost whole before its first page shows.
                r
                    .custom(async (file: {asset?: {_ref?: string}} | undefined, context) => {
                        const ref = file?.asset?._ref;
                        if (!ref) return true;
                        const asset = await context.getClient({apiVersion}).fetch<{url: string; size: number} | null>("*[_id == $ref][0]{url, size}", {ref});
                        return (asset && (await pdfWebWarning(viewablePdfUrl(asset.url), asset.size))) ?? true;
                    })
                    .warning(),
            ],
        }),
        defineField({
            name: "available",
            title: "Make available to download",
            description: "Turn off to hide this version from the site without deleting it.",
            type: "boolean",
            initialValue: true,
        }),
    ],
    orderings: [{title: "Newest first", name: "publishedAtDesc", by: [{field: "publishedAt", direction: "desc"}]}],
    preview: {
        select: {ne: "title.ne", en: "title.en", date: "publishedAt", available: "available"},
        prepare: ({ne, en, date, available}) => ({
            title: ne || en || "Untitled",
            subtitle: [date, available === false ? "hidden from site" : "downloadable"].filter(Boolean).join(" · "),
        }),
    },
});

export const album = defineType({
    name: "album",
    title: "Gallery albums",
    type: "document",
    icon: ImagesIcon,
    fields: [
        defineField({name: "title", title: "Title", type: "localeString", validation: requireNepali}),
        slugField(),
        defineField({name: "date", title: "Event date", type: "date"}),
        defineField({name: "description", title: "Description", type: "localeText"}),
        defineField({name: "cover", title: "Cover", description: "Defaults to the first photo.", type: "localeImage"}),
        defineField({
            name: "images",
            title: "Photos",
            type: "array",
            of: [defineArrayMember({type: "localeImage"})],
            options: {layout: "grid"},
        }),
    ],
    orderings: [{title: "Newest first", name: "dateDesc", by: [{field: "date", direction: "desc"}]}],
    preview: {
        select: {ne: "title.ne", en: "title.en", media: "cover", first: "images.0", count: "images.length"},
        prepare: ({ne, en, media, first, count}) => ({title: ne || en || "Untitled", subtitle: count ? `${count} photos` : undefined, media: media || first}),
    },
});

