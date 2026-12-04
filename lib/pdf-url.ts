/** Sanity files are read through the same-origin rewrite in next.config.ts (range requests); other URLs as they are. */
export const viewablePdfUrl = (url: string) => url.replace(/^https:\/\/cdn\.sanity\.io\/files\/[^/]+\//, "/api/banshawali/");
