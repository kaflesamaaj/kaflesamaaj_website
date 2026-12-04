"use client";

import {type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState, type WheelEvent as ReactWheelEvent} from "react";
import {Dialog as DialogPrimitive} from "radix-ui";
import {Download, LoaderCircle, Maximize, Minus, Plus, Share2, X} from "lucide-react";
import type {FamilyBrand, FamilyUpdate} from "@/lib/content";
import type {Faces} from "@/components/family/paint";

/*
 * Full-screen viewer for one card's image. The JPEG is painted in the browser
 * the moment the viewer opens (paint.ts, loaded on first use), then shown with
 * zoom (buttons, wheel, pinch, double tap), pan (drag) and save / share.
 * Transform only: no re-render of the image while zooming.
 */

const MIN = 1;
const MAX = 6;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export interface ViewerLabels {
    close: string;
    zoomIn: string;
    zoomOut: string;
    fit: string;
    save: string;
    share: string;
    preparing: string;
    failed: string;
}

type View = {scale: number; x: number; y: number};

export function FamilyViewer({update, brand, faces, labels, onClose}: {update: FamilyUpdate | null; brand: FamilyBrand | null; faces: Faces; labels: ViewerLabels; onClose: () => void}) {
    const [image, setImage] = useState<{id: string; url: string; blob: Blob} | null>(null);
    const [failed, setFailed] = useState<string | null>(null);
    const [view, setView] = useState<View>({scale: 1, x: 0, y: 0});
    const stage = useRef<HTMLDivElement>(null);
    const pointers = useRef(new Map<number, {x: number; y: number}>());
    const gesture = useRef<{distance: number; scale: number; mid: {x: number; y: number}; view: View} | null>(null);
    const lastTap = useRef(0);

    const ready = update && image?.id === update.id ? image : null;
    const error = update && failed === update.id;

    useEffect(() => {
        if (!update) return;
        let live = true;
        import("@/components/family/paint")
            .then(({renderCard}) => renderCard(update, brand, faces))
            .then((blob) => {
                if (!live) return;
                setImage((old) => {
                    if (old) URL.revokeObjectURL(old.url);
                    return {id: update.id, url: URL.createObjectURL(blob), blob};
                });
                setView({scale: 1, x: 0, y: 0});
            })
            .catch(() => live && setFailed(update.id));
        return () => {
            live = false;
        };
    }, [update, brand, faces]);

    useEffect(() => () => {
        setImage((old) => {
            if (old) URL.revokeObjectURL(old.url);
            return null;
        });
    }, []);

    /** Zoom to `next`, keeping the stage point (px, py) — relative to its centre — still. */
    const zoomAt = useCallback((next: number, px = 0, py = 0, from?: View) => {
        setView((current) => {
            const base = from ?? current;
            const scale = clamp(next, MIN, MAX);
            if (scale === MIN) return {scale, x: 0, y: 0};
            const k = scale / base.scale;
            return {scale, x: px - (px - base.x) * k, y: py - (py - base.y) * k};
        });
    }, []);

    const local = (clientX: number, clientY: number) => {
        const rect = stage.current!.getBoundingClientRect();
        return {x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2};
    };

    const onWheel = (e: ReactWheelEvent) => {
        const p = local(e.clientX, e.clientY);
        zoomAt(view.scale * Math.exp(-e.deltaY * 0.0022), p.x, p.y);
    };

    const onPointerDown = (e: ReactPointerEvent) => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        pointers.current.set(e.pointerId, local(e.clientX, e.clientY));
        if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            gesture.current = {distance: Math.hypot(a.x - b.x, a.y - b.y), scale: view.scale, mid: {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}, view};
        }
        if (pointers.current.size === 1) {
            const now = Date.now();
            if (now - lastTap.current < 300) {
                const p = local(e.clientX, e.clientY);
                zoomAt(view.scale > 1.5 ? 1 : 2.5, p.x, p.y);
            }
            lastTap.current = now;
        }
    };

    const onPointerMove = (e: ReactPointerEvent) => {
        const prev = pointers.current.get(e.pointerId);
        if (!prev) return;
        const p = local(e.clientX, e.clientY);
        pointers.current.set(e.pointerId, p);
        if (pointers.current.size === 2 && gesture.current) {
            const [a, b] = [...pointers.current.values()];
            const g = gesture.current;
            zoomAt(g.scale * (Math.hypot(a.x - b.x, a.y - b.y) / g.distance), g.mid.x, g.mid.y, g.view);
        } else if (pointers.current.size === 1 && view.scale > 1) {
            setView((v) => ({...v, x: v.x + p.x - prev.x, y: v.y + p.y - prev.y}));
        }
    };

    const onPointerUp = (e: ReactPointerEvent) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size < 2) gesture.current = null;
    };

    const filename = update ? `${update.heading}-${update.name}`.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "-") + ".jpg" : "card.jpg";

    const save = () => {
        if (!ready) return;
        const link = document.createElement("a");
        link.href = ready.url;
        link.download = filename;
        link.click();
    };

    const file = ready ? new File([ready.blob], filename, {type: "image/jpeg"}) : null;
    const canShare = Boolean(file && typeof navigator !== "undefined" && navigator.canShare?.({files: [file]}));
    const share = () => {
        if (file) navigator.share({files: [file], title: update?.name}).catch(() => undefined);
    };

    const button = "grid size-11 cursor-pointer place-items-center rounded-full text-white hover:bg-white/15 disabled:opacity-40";

    return (
        <DialogPrimitive.Root open={Boolean(update)} onOpenChange={(open) => !open && onClose()}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md"/>
                <DialogPrimitive.Content className="fixed inset-0 z-[61] flex flex-col text-white outline-none" aria-describedby={undefined}>
                    <div className="flex items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
                        <DialogPrimitive.Title className="min-w-0 flex-1 truncate px-2 text-small font-semibold">
                            {update ? `${update.heading} · ${update.name}` : ""}
                        </DialogPrimitive.Title>
                        <DialogPrimitive.Close className={button} aria-label={labels.close}>
                            <X className="size-5"/>
                        </DialogPrimitive.Close>
                    </div>

                    <div
                        ref={stage}
                        className="relative min-h-0 flex-1 touch-none overflow-hidden select-none"
                        onWheel={onWheel}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onPointerCancel={onPointerUp}
                        style={{cursor: view.scale > 1 ? "grab" : "zoom-in"}}
                    >
                        {ready ? (
                            // eslint-disable-next-line @next/next/no-img-element -- a blob: URL painted in the browser
                            <img
                                src={ready.url}
                                alt={update ? `${update.heading} — ${update.name}` : ""}
                                draggable={false}
                                className="absolute inset-0 m-auto max-h-full max-w-full object-contain p-3 will-change-transform"
                                style={{transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`}}
                            />
                        ) : (
                            <p className="absolute inset-0 grid place-items-center text-small text-white/80" role="status">
                                {error ? labels.failed : (
                                    <span className="inline-flex items-center gap-2">
                                        <LoaderCircle data-motion className="size-5 motion-safe:animate-spin" aria-hidden/> {labels.preparing}
                                    </span>
                                )}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center justify-center gap-1 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                        <button type="button" className={button} onClick={() => zoomAt(view.scale / 1.5)} disabled={!ready || view.scale <= MIN} aria-label={labels.zoomOut}>
                            <Minus className="size-5"/>
                        </button>
                        <span className="w-14 text-center text-meta tabular-nums text-white/80" aria-live="polite">{Math.round(view.scale * 100)}%</span>
                        <button type="button" className={button} onClick={() => zoomAt(view.scale * 1.5)} disabled={!ready || view.scale >= MAX} aria-label={labels.zoomIn}>
                            <Plus className="size-5"/>
                        </button>
                        <button type="button" className={button} onClick={() => setView({scale: 1, x: 0, y: 0})} disabled={!ready || view.scale === 1} aria-label={labels.fit}>
                            <Maximize className="size-5"/>
                        </button>
                        <span className="mx-2 h-6 w-px bg-white/20" aria-hidden/>
                        {canShare && (
                            <button type="button" className={button} onClick={share} aria-label={labels.share}>
                                <Share2 className="size-5"/>
                            </button>
                        )}
                        <button type="button" onClick={save} disabled={!ready} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-small font-semibold text-black hover:bg-white/85 disabled:opacity-40">
                            <Download className="size-4" aria-hidden/> {labels.save}
                        </button>
                    </div>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
