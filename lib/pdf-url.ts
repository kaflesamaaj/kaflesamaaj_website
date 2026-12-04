/** Sanity files are read through app/api/pdf (same-origin, range requests); other URLs as they are. */
export const viewablePdfUrl = (url: string) => url.replace(/^https:\/\/cdn\.sanity\.io\/files\/[^/]+\//, "/api/pdf/");
