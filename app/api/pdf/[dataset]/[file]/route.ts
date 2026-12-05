import type {NextRequest} from "next/server";
import {projectId} from "@/sanity/env";

/**
 * Sanity PDF files, same-origin and byte-range aware, for the Banshabali reader
 * (components/pdf-reader.tsx), which loads them page by page.
 *
 * Why not a rewrite: Sanity's CDN hides Accept-Ranges cross-origin (so the
 * browser would fetch whole files), and Vercel's CDN caches rewritten responses
 * by URL alone, answering every Range request with whichever range it cached
 * first, which corrupts the PDF. Responses here are only cached by the browser,
 * which keys ranges correctly; the files are content-addressed, so never stale.
 */
const PASS = ["content-type", "content-length", "content-range", "accept-ranges", "etag", "last-modified"];

export async function GET(request: NextRequest, ctx: RouteContext<"/api/pdf/[dataset]/[file]">) {
    const {dataset, file} = await ctx.params;
    if (!/^[a-z0-9_-]+$/.test(dataset) || !/^[a-f0-9]+\.pdf$/.test(file)) return new Response("Not found", {status: 404});

    const range = request.headers.get("range");
    const upstream = await fetch(`https://cdn.sanity.io/files/${projectId}/${dataset}/${file}`, {
        headers: range ? {Range: range} : {},
        cache: "no-store",
        signal: request.signal,
    }).catch(() => null);
    if (!upstream) return new Response("Upstream unreachable", {status: 502});
    if (!upstream.ok) return new Response(null, {status: upstream.status});

    const headers = new Headers({"Cache-Control": "private, max-age=31536000, immutable"});
    for (const name of PASS) {
        const value = upstream.headers.get(name);
        if (value) headers.set(name, value);
    }
    headers.set("Accept-Ranges", "bytes");
    return new Response(upstream.body, {status: upstream.status, headers});
}
