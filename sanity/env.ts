export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-11-01";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";

/** False until NEXT_PUBLIC_SANITY_PROJECT_ID is set, so the site still renders without a CMS. */
export const isSanityConfigured = /^[a-z0-9-]+$/.test(projectId) && projectId !== "your-project-id";
