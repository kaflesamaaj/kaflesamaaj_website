import "server-only";
import {createClient, type QueryParams} from "next-sanity";
import {apiVersion, dataset, isSanityConfigured, projectId} from "../env";

/*
 * Caching strategy
 * ────────────────
 * Every query result is cached by Next.js and tagged with the document types
 * it reads (e.g. "post", "member"). Publishing in the Studio fires a Sanity
 * webhook → /api/revalidate → revalidateTag(<type>), so content updates go
 * live within seconds without a rebuild or redeploy.
 *
 * Results also refresh on their own after a minute, webhook or not, so a
 * missing or failing webhook can never leave the site on old content (e.g. a
 * replaced Banshabali PDF): the webhook only makes it instant.
 *
 * In development nothing is cached (webhooks can't reach localhost), so
 * Studio edits show up on the next reload.
 */

const CACHE_SECONDS = process.env.NODE_ENV === "development" ? 0 : 60;

export const client = isSanityConfigured
    ? createClient({
          projectId,
          dataset,
          apiVersion,
          // Next.js caches the responses itself; reading the live API keeps
          // webhook-triggered refreshes from picking up a stale CDN copy.
          useCdn: false,
          token: process.env.SANITY_API_READ_TOKEN || undefined,
          perspective: "published",
          timeout: 15_000,
      })
    : null;

/** Cached, tagged Sanity fetch. Returns `fallback` if Sanity isn't configured or the request fails. */
export async function sanityFetch<T>({query, params = {}, tags, fallback}: {query: string; params?: QueryParams; tags: string[]; fallback: T}): Promise<T> {
    if (!client) return fallback;
    try {
        const result = await client.fetch<T>(query, params, {next: {revalidate: CACHE_SECONDS, tags: ["sanity", ...tags]}});
        return result ?? fallback;
    } catch (error) {
        console.error("[sanity] query failed", error);
        return fallback;
    }
}
