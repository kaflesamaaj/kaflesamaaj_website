/**
 * Shapes of the seed content in content/seed/*.json.
 *
 * The seed is the content migrated from the old kaflesamaj.com site. It is only
 * read by scripts/seed-sanity.ts (`npm run seed`) to import it into Sanity (people
 * and committees go to the Kafle Banshabali instead: scripts/banshabali/); the
 * site reads Sanity and the Banshabali API. The enums below are shared with the app.
 *
 * Localized values are { ne, en? }. Nepali is always present; English only when
 * a real English version existed on the old site.
 * Image / file URLs are absolute URLs on the old site (https://kaflesamaj.com/uploads/…).
 */

export type Localized<T = string> = {ne: T; en?: T};

export interface SeedImage {
    url: string;
    alt?: Localized;
}

/** Minimal Portable Text: paragraphs/headings/quotes with plain spans, plus inline images. */
export interface PTSpan {
    _type: "span";
    _key: string;
    text: string;
    marks: string[]; // "strong" | "em" | link mark keys
}

export interface PTBlock {
    _type: "block";
    _key: string;
    style: "normal" | "h2" | "h3" | "blockquote";
    children: PTSpan[];
    markDefs: {_type: "link"; _key: string; href: string}[];
    listItem?: "bullet" | "number";
    level?: number;
}

export interface PTImage {
    _type: "image";
    _key: string;
    url: string;
    alt?: Localized;
}

export type PortableText = (PTBlock | PTImage)[];

export interface SeedSettings {
    title: Localized;
    description: Localized;
    email: string;
    phones: string[];
    address: Localized;
    facebookUrl?: string;
    bank: {
        bankName: Localized;
        branch: Localized;
        accountName: Localized;
        accountNumber: string;
    };
}

/** Standalone rich-text pages: about, introduction, history … */
export interface SeedPage {
    slug: string;
    title: Localized;
    excerpt?: Localized;
    mainImage?: SeedImage;
    body: Localized<PortableText>;
    legacyUrl: string;
}

export type PostType = "news" | "notice" | "article";

export interface SeedAttachment {
    title: Localized;
    url: string;
    mimeType?: string;
}

export interface SeedPost {
    slug: string;
    postType: PostType;
    title: Localized;
    excerpt?: Localized;
    /** ISO date (AD), converted from the Bikram Sambat date on the old site. */
    publishedAt: string;
    /** Original BS date as YYYY-MM-DD in ASCII digits, for reference. */
    publishedAtBs: string;
    author?: string;
    mainImage?: SeedImage;
    body: Localized<PortableText>;
    attachments: SeedAttachment[];
    legacyUrl: string;
}

export type MembershipType = "lifetime" | "ordinary";

export interface SeedPerson {
    /** Stable kebab-case id, e.g. "khyam-narayan-kafle" (suffix -2, -3 for duplicates). */
    id: string;
    name: Localized;
    photo?: SeedImage;
    address?: Localized;
    phone?: string;
    email?: string;
    bio?: Localized;
    membershipType?: MembershipType;
    founder?: boolean;
    /** Original display order inside its source list. */
    order: number;
    legacyUrl?: string;
}

export type CommitteeLevel = "central" | "provincial" | "district" | "local";

export interface SeedCommittee {
    slug: string;
    level: CommitteeLevel;
    title: Localized;
    area?: Localized;
    tenure?: Localized;
    members: {person: string; role?: Localized}[];
    legacyUrl: string;
}

export type DocumentCategory = "constitution" | "archive" | "folklore" | "inscription" | "banshawali" | "smarika" | "gotriya" | "other";

export interface SeedDocument {
    slug: string;
    category: DocumentCategory;
    title: Localized;
    description?: Localized;
    cover?: SeedImage;
    fileUrl: string;
    publishedAt?: string;
    legacyUrl: string;
}

export interface SeedAlbum {
    slug: string;
    title: Localized;
    date?: string;
    cover: SeedImage;
    images: SeedImage[];
    legacyUrl: string;
}

export interface SeedSlide {
    image: SeedImage;
    title?: Localized;
    order: number;
}
