import {NextResponse, type NextRequest} from "next/server";
import {CMS_COOKIE, CMS_LOGIN_PATH} from "@/lib/cms-auth/session";

// POST only, so a link or image on another site can't sign editors out.
export async function POST(request: NextRequest) {
    const response = NextResponse.redirect(new URL(CMS_LOGIN_PATH, request.url), 303);
    response.cookies.delete(CMS_COOKIE);
    return response;
}
