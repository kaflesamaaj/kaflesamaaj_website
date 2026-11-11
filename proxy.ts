import {type NextRequest, NextResponse} from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import {routing} from "./i18n/routing";
import {CMS_COOKIE, CMS_LOGIN_PATH, STUDIO_PATH, verifyCmsSession} from "./lib/cms-auth/session";

const intl = createIntlMiddleware(routing);

export default async function proxy(request: NextRequest) {
    const {pathname, search} = request.nextUrl;

    // ── CMS: only people listed in CMS_USERS may open the Studio ──
    if (pathname === STUDIO_PATH || pathname.startsWith(`${STUDIO_PATH}/`)) {
        const session = await verifyCmsSession(request.cookies.get(CMS_COOKIE)?.value);
        if (!session) {
            const login = new URL(CMS_LOGIN_PATH, request.url);
            login.searchParams.set("next", pathname + search);
            const response = NextResponse.redirect(login);
            response.cookies.delete(CMS_COOKIE);
            return response;
        }
        const response = NextResponse.next();
        response.headers.set("X-Robots-Tag", "noindex, nofollow");
        return response;
    }

    if (pathname.startsWith("/cms")) {
        const response = NextResponse.next();
        response.headers.set("X-Robots-Tag", "noindex, nofollow");
        return response;
    }

    // ── Public site: locale prefix routing (/ → /ne, hreflang Link headers) ──
    return intl(request);
}

export const config = {
    // Skip Next internals, API routes and any file with an extension (images, robots.txt, sitemap.xml …)
    matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
