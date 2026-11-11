// Edge-safe helpers for the CMS session cookie (used by proxy.ts and server code).
import {jwtVerify, SignJWT} from "jose";

export const CMS_COOKIE = "kafle_cms_session";
export const CMS_LOGIN_PATH = "/cms/login";
export const STUDIO_PATH = "/studio";

export interface CmsSession {
    email: string;
}

function secretKey() {
    const secret = process.env.CMS_SESSION_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("CMS_SESSION_SECRET must be set to at least 32 characters (see .env.example).");
    }
    return new TextEncoder().encode(secret);
}

export function sessionHours() {
    const hours = Number(process.env.CMS_SESSION_HOURS);
    return Number.isFinite(hours) && hours > 0 ? hours : 12;
}

export async function signCmsSession(email: string) {
    return new SignJWT({email})
        .setProtectedHeader({alg: "HS256"})
        .setIssuedAt()
        .setAudience("kafle-cms")
        .setExpirationTime(`${sessionHours()}h`)
        .sign(secretKey());
}

/** Returns the session if the token is valid and its user is still listed in CMS_USERS. */
export async function verifyCmsSession(token: string | undefined): Promise<CmsSession | null> {
    if (!token) return null;
    try {
        const {payload} = await jwtVerify(token, secretKey(), {audience: "kafle-cms", algorithms: ["HS256"]});
        const email = typeof payload.email === "string" ? payload.email : null;
        // Removing someone from CMS_USERS revokes their access on the next request.
        if (!email || !allowedEmails().has(email)) return null;
        return {email};
    } catch {
        return null;
    }
}

/** Parses CMS_USERS="a@x.com:pass1,b@y.com:pass2" into a map of email → password. */
export function cmsUsers(): Map<string, string> {
    const users = new Map<string, string>();
    for (const entry of (process.env.CMS_USERS ?? "").split(",")) {
        const i = entry.indexOf(":");
        if (i <= 0) continue;
        const email = entry.slice(0, i).trim().toLowerCase();
        const password = entry.slice(i + 1).trim();
        if (email && password) users.set(email, password);
    }
    return users;
}

function allowedEmails() {
    return new Set(cmsUsers().keys());
}
