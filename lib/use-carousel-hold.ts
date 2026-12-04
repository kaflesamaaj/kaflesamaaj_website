"use client";

import {type FocusEvent, type PointerEvent, useCallback, useEffect, useRef, useState} from "react";

/*
 * When an auto-advancing carousel should hold still. Both home carousels
 * (news hero, family feed) time their slides with a CSS animation on the
 * progress bar whose `animationend` advances the slide, so holding is just
 * `animation-play-state: paused` — the bar freezes where it is and carries on
 * from there, which is the live feedback a visitor sees.
 *
 * It holds while: a mouse is over it, a keyboard user is inside it (only
 * :focus-visible, so clicking an arrow does not stop it for good), it is
 * being dragged, it is mostly off screen, or the browser tab is hidden.
 */
type Reason = "hover" | "focus" | "drag" | "offscreen" | "hidden";

export function useCarouselHold<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [reasons, setReasons] = useState<Record<Reason, boolean>>({hover: false, focus: false, drag: false, offscreen: false, hidden: false});

    const set = useCallback((reason: Reason, on: boolean) => setReasons((r) => (r[reason] === on ? r : {...r, [reason]: on})), []);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(([entry]) => set("offscreen", !entry.isIntersecting), {threshold: 0.35});
        observer.observe(el);
        const onVisibility = () => set("hidden", document.visibilityState === "hidden");
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            observer.disconnect();
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, [set]);

    const bind = {
        ref,
        onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && set("hover", true),
        onPointerLeave: () => set("hover", false),
        onFocus: (e: FocusEvent) => (e.target as HTMLElement).matches?.(":focus-visible") && set("focus", true),
        onBlur: (e: FocusEvent) => !e.currentTarget.contains(e.relatedTarget) && set("focus", false),
    };

    return {held: Object.values(reasons).some(Boolean), bind, setDragging: (on: boolean) => set("drag", on)};
}
