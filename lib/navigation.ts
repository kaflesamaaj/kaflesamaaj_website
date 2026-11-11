/**
 * Site map. The header, mobile menu and footer are all generated from this,
 * so a page only has to be added here once.
 *
 * Old site (kaflesamaj.com) had 11 top-level items, some empty; they are
 * grouped here into four menus. Legacy URLs are redirected in next.config.ts.
 */

export type NavKey =
    | "about"
    | "introduction"
    | "history"
    | "founders"
    | "notices"
    | "news"
    | "articles"
    | "committees"
    | "positions"
    | "members"
    | "publications"
    | "gallery"
    | "contact"
    | "donate";

export interface NavLink {
    key: NavKey;
    href: string;
}

export interface NavGroup {
    key: "about_group" | "organisation_group" | "updates_group" | "resources_group";
    items: NavLink[];
}

/** The four top-level menus. Donate and the Digital Banshabali sit beside them as buttons. */
export const MAIN_NAV: NavGroup[] = [
    {
        key: "about_group",
        items: [
            {key: "about", href: "/about"},
            {key: "introduction", href: "/introduction"},
            {key: "history", href: "/history"},
            {key: "founders", href: "/founders"},
        ],
    },
    {
        key: "organisation_group",
        items: [
            {key: "committees", href: "/committees"},
            {key: "positions", href: "/positions"},
            {key: "members", href: "/members"},
            {key: "contact", href: "/contact"},
        ],
    },
    {
        key: "updates_group",
        items: [
            {key: "notices", href: "/notices"},
            {key: "news", href: "/news"},
            {key: "articles", href: "/articles"},
        ],
    },
    {
        key: "resources_group",
        items: [
            {key: "publications", href: "/publications"},
            {key: "gallery", href: "/gallery"},
        ],
    },
];

/** The Digital Banshabali app (external). */
export const BANSHABALI_URL = "https://kafle.banshabali.com";
/** Our page about it: where every "Digital Banshabali" link on the site points (good for SEO); its buttons open the app. */
export const BANSHABALI_PAGE = "/digital-kafle-banshabali";
/** Notice that collects missing people for the Banshabali (its form is linked from the Banshabali band and page). */
export const BANSHABALI_FORM_NOTICE = "form-for-kafle-genealogy";

/** True when `pathname` is `href` or a page below it. */
export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
