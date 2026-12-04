import type {MetadataRoute} from "next";
import {INDEXABLE, SITE_URL} from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
    if (!INDEXABLE) return {rules: [{userAgent: "*", disallow: "/"}]};
    return {
        rules: [{userAgent: "*", allow: "/", disallow: ["/studio", "/cms", "/api"]}],
        sitemap: `${SITE_URL}/sitemap.xml`,
        host: SITE_URL,
    };
}
