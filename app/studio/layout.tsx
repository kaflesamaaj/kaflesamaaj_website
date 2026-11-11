import type {ReactNode} from "react";
import {requireCmsSession} from "@/lib/cms-auth/server";

export {metadata, viewport} from "next-sanity/studio";

export default async function StudioLayout({children}: {children: ReactNode}) {
    // proxy.ts already redirects anonymous visitors; this re-checks on the server.
    await requireCmsSession();
    return (
        // suppressHydrationWarning: browser extensions add attributes to <html> before React loads.
        <html lang="en" suppressHydrationWarning>
            <body style={{margin: 0}}>{children}</body>
        </html>
    );
}
