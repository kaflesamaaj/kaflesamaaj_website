"use server";

import {createHash, timingSafeEqual} from "node:crypto";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {CMS_COOKIE, cmsUsers, sessionHours, signCmsSession, STUDIO_PATH} from "./session";

export interface LoginState {
    error?: string;
    email?: string;
}

// Compare fixed-length digests so the comparison takes the same time
// whatever the password length or how many characters match.
function safeEqual(a: string, b: string) {
    const ha = createHash("sha256").update(a).digest();
    const hb = createHash("sha256").update(b).digest();
    return timingSafeEqual(ha, hb);
}

/** Only allow redirects back into the Studio, never to another site. */
function safeNext(next: FormDataEntryValue | null) {
    return typeof next === "string" && (next === STUDIO_PATH || next.startsWith(`${STUDIO_PATH}/`)) ? next : STUDIO_PATH;
}

export async function cmsLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");

    const users = cmsUsers();
    if (users.size === 0) {
        return {error: "No CMS users are configured. Add CMS_USERS to your .env file.", email};
    }

    // Always run a comparison, even for unknown emails, so response time
    // does not reveal which emails are allowed.
    const expected = users.get(email) ?? "\0invalid";
    const ok = safeEqual(password, expected) && users.has(email);
    if (!ok) {
        return {error: "Incorrect email or password.", email};
    }

    const token = await signCmsSession(email);
    (await cookies()).set(CMS_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: sessionHours() * 60 * 60,
    });

    redirect(safeNext(formData.get("next")));
}

