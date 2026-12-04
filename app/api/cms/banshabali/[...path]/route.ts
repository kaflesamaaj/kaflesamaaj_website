import type {NextRequest} from "next/server";
import {BANSHABALI_CAST_URL} from "@/lib/banshabali";
import {CMS_COOKIE, verifyCmsSession} from "@/lib/cms-auth/session";

/**
 * Read-only pass-through to the Banshabali public API for the Studio's pickers
 * (sanity/components/BanshabaliInputs.tsx). Only signed-in CMS users may use it,
 * and the API key never reaches the browser.
 */
const ALLOWED = new Set(["meta", "people", "committees", "posts"]);

export async function GET(request: NextRequest, ctx: RouteContext<"/api/cms/banshabali/[...path]">) {
    if (!(await verifyCmsSession(request.cookies.get(CMS_COOKIE)?.value))) return new Response("Sign in to the CMS first", {status: 401});
    if (!BANSHABALI_CAST_URL) return Response.json({detail: "BANSHABALI_API_URL or BANSHABALI_CAST_ID is not set"}, {status: 503});

    const {path} = await ctx.params;
    if (!ALLOWED.has(path[0]) || path.some((p) => !/^[\w-]+$/.test(p))) return new Response("Not found", {status: 404});

    const key = process.env.BANSHABALI_API_KEY;
    const upstream = await fetch(`${BANSHABALI_CAST_URL}/${path.join("/")}/${request.nextUrl.search}`, {
        headers: {Accept: "application/json", "X-Api-Key": key ?? ""},
        cache: "no-store",
    }).catch(() => null);
    if (!upstream) return Response.json({detail: "Banshabali is unreachable"}, {status: 502});
    return new Response(upstream.body, {status: upstream.status, headers: {"Content-Type": "application/json", "Cache-Control": "no-store"}});
}
