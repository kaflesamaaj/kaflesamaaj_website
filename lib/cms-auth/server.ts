import "server-only";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {CMS_COOKIE, CMS_LOGIN_PATH, verifyCmsSession} from "./session";

/** Server-side guard for CMS pages (second line of defence behind proxy.ts). */
export async function requireCmsSession() {
    const session = await verifyCmsSession((await cookies()).get(CMS_COOKIE)?.value);
    if (!session) redirect(CMS_LOGIN_PATH);
    return session;
}
