import type {NextConfig} from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/**
 * URLs of the old kaflesamaj.com (Laravel) site → their new home, so links,
 * bookmarks and search results keep working after the switch. Paths without a
 * locale are then sent to /ne/… by proxy.ts.
 */
const LEGACY_MENU: Record<string, string> = {
    about: "/about",
    introduction: "/introduction",
    "our-history": "/history",
    kimbadanti: "/publications",
    tamrapatrashilalekh: "/publications",
    research: "/publications",
    archives: "/publications",
    publication: "/publications",
    legislation: "/publications",
    smarika: "/publications",
    "gotriya-chhalfal": "/publications",
    others: "/publications",
    bangsawali: "/publications",
    lekhrachana: "/articles",
    founder: "/founders",
    donation: "/donate",
    general: "/donate",
    specific: "/donate",
    member: "/members",
    "ordinary-member": "/members",
    "life-time-member": "/members",
    occupation: "/members",
    committee: "/committees",
    "central-committee": "/committees/central-committee",
    "provincial-committee": "/committees",
    "district-committee": "/committees/district-committee",
    "local-committee": "/committees/local-committee",
    gallery: "/gallery",
    contact: "/contact",
};

/** Photos come from the Banshabali instance the API points at (its /media/ files). */
const banshabali = (() => {
    try {
        const u = new URL(process.env.BANSHABALI_API_URL || "");
        return [{protocol: u.protocol.replace(":", "") as "http" | "https", hostname: u.hostname, port: u.port, pathname: "/media/**"}];
    } catch {
        return [];
    }
})();

const nextConfig: NextConfig = {
    poweredByHeader: false,
    reactStrictMode: true,
    images: {
        // 75 for pages; 90 for the family card images painted in the browser (components/family/paint.ts).
        qualities: [75, 90],
        remotePatterns: [
            {protocol: "https", hostname: "cdn.sanity.io"},
            // Migrated content is served from the old site until it is imported into Sanity (npm run seed)
            {protocol: "https", hostname: "kaflesamaj.com"},
            {protocol: "https", hostname: "www.kaflesamaj.com"},
            ...banshabali,
        ],
        // In development the Banshabali API (and its photos) runs on localhost.
        dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    },
    async rewrites() {
        // The Banshabali reader (components/pdf-reader.tsx) loads PDFs page by page with HTTP
        // range requests. Sanity's CDN doesn't expose Accept-Ranges cross-origin, so the browser
        // would fetch the whole file (hundreds of MB); served same-origin, only the pages read are fetched.
        const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "dzr62s2p";
        return [{source: "/api/banshawali/:dataset/:file([a-f0-9]+\\.pdf)", destination: `https://cdn.sanity.io/files/${project}/:dataset/:file`}];
    },
    async redirects() {
        return [
            ...Object.entries(LEGACY_MENU).map(([slug, destination]) => ({source: `/menu/${slug}`, destination, permanent: true})),
            {source: "/menu/:slug", destination: "/", permanent: false},
            {source: "/notice/:slug", destination: "/notices/:slug", permanent: true},
            {source: "/lekhrachana/:slug", destination: "/articles/:slug", permanent: true},
            // Old committee-member slugs don't map 1:1 to the new person ids
            {source: "/committee/:slug", destination: "/committees/central-committee", permanent: true},
            {source: "/committee-type/:type", destination: "/committees", permanent: true},
            {source: "/member/:id", destination: "/members", permanent: false},
            {source: "/occupation/:slug", destination: "/members", permanent: true},
            {source: "/locale/:lang", destination: "/", permanent: false},
            {source: "/search", destination: "/", permanent: false},
        ];
    },
};

export default withNextIntl(nextConfig);
