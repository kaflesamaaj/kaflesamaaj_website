import {revalidateTag} from "next/cache";
import type {NextRequest} from "next/server";
import {parseBody} from "next-sanity/webhook";

/**
 * Sanity webhook target. Configure at sanity.io/manage → API → Webhooks:
 *   URL:        https://<site>/api/revalidate
 *   Dataset:    the dataset this deploy reads (dev / production)
 *   Trigger on: create, update, delete
 *   Projection: {_type}
 *   Secret:     SANITY_REVALIDATE_SECRET
 *
 * Every cached query is tagged with the document types it reads, so only the
 * affected pages are refreshed on their next visit.
 */
export async function POST(req: NextRequest) {
    const secret = process.env.SANITY_REVALIDATE_SECRET;
    if (!secret) return new Response("Revalidation is not configured", {status: 501});

    try {
        const {isValidSignature, body} = await parseBody<{_type?: string}>(req, secret, true);
        if (!isValidSignature) return new Response("Invalid signature", {status: 401});
        if (!body?._type) return new Response("Missing _type", {status: 400});

        // expire: 0 → the next visitor gets fresh content instead of a stale copy.
        revalidateTag(body._type, {expire: 0});
        return Response.json({revalidated: body._type, now: Date.now()});
    } catch (error) {
        console.error("[revalidate]", error);
        return new Response("Bad request", {status: 400});
    }
}
