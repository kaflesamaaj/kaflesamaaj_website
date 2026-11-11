"use client";

import type {ReactNode} from "react";
import {ThemeProvider as NextThemesProvider} from "next-themes";

/*
 * next-themes renders a tiny inline <script> that sets the theme class before
 * the first paint (no flash). React 19 warns whenever a client render creates
 * a <script> ("Encountered a script tag while rendering React component"),
 * because such scripts never run. It exempts data blocks (non-JS types), so:
 *   • server: a normal script → it runs during HTML parsing, as intended;
 *   • client: marked as a data block → nothing re-runs (the theme is already
 *     applied) and React stays quiet.
 * suppressHydrationWarning covers the `type` attribute differing between the two.
 */
const scriptProps =
    typeof window === "undefined" ? {suppressHydrationWarning: true} : ({type: "application/json", suppressHydrationWarning: true} as const);

export function ThemeProvider({children}: {children: ReactNode}) {
    return (
        <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange scriptProps={scriptProps}>
            {children}
        </NextThemesProvider>
    );
}
