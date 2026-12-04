"use client";

import {useEffect, useRef, useState, type ReactNode} from "react";
import {usePathname} from "@/i18n/navigation";
import {cn} from "@/lib/utils";

/**
 * Fixed site header that is transparent while the page is at the very top
 * (so the hero shows through) and gets a solid, blurred background once the
 * page is scrolled. Uses IntersectionObservers instead of scroll listeners.
 * The switch is instant.
 *
 * On the landing page only, while it sits over the always-dark news hero
 * (marked `data-header-dark`), it takes the dark theme regardless of the
 * visitor's setting. Once the hero has scrolled out from under it, and on
 * every other page, it follows the site theme.
 */
export function HeaderShell({children}: {children: ReactNode}) {
    const marker = useRef<HTMLDivElement>(null);
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    // Only the landing page may override the theme. It opens on its always-dark hero, so assume
    // "over the hero" there so the first paint matches (no light flash before the observer reports).
    const isHome = pathname === "/";
    const [heroUnderHeader, setHeroUnderHeader] = useState(true);
    const overDark = isHome && heroUnderHeader;

    useEffect(() => {
        const el = marker.current;
        if (!el) return;
        const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), {rootMargin: "8px 0px 0px 0px"});
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isHome) return;
        const dark = document.querySelector("[data-header-dark]");
        if (!dark) return;
        // Root shrunk to a thin strip at the top of the viewport: "is the dark area under the header?"
        const observer = new IntersectionObserver(([entry]) => setHeroUnderHeader(entry.isIntersecting), {rootMargin: "0px 0px -94% 0px"});
        observer.observe(dark);
        return () => {
            observer.disconnect();
            // Reset for the next visit to the home page, which again opens on the hero.
            setHeroUnderHeader(true);
        };
    }, [isHome]);

    return (
        <>
            <div ref={marker} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px"/>
            <header
                data-scrolled={scrolled}
                className={cn(
                    "fixed inset-x-0 top-0 z-50 w-full",
                    overDark && "dark text-foreground",
                    !scrolled ? "bg-transparent" : overDark ? "bg-background/60 backdrop-blur-xl" : "bg-background/85 backdrop-blur-xl",
                )}
            >
                {children}
            </header>
        </>
    );
}
