"use client";

import "pdfjs-dist/legacy/web/pdf_viewer.css";
import {useEffect, useRef, useState} from "react";
import {useTranslations} from "next-intl";
import {ArrowLeft, Download, ExternalLink, Loader2, Minus, MoveHorizontal, Plus} from "lucide-react";
import type {PDFDocumentLoadingTask} from "pdfjs-dist/legacy/build/pdf.mjs";
import type {PDFViewer} from "pdfjs-dist/legacy/web/pdf_viewer.mjs";
import {Link} from "@/i18n/navigation";
import {cn} from "@/lib/utils";
import type {DownloadVersion} from "@/components/home/sections";

/*
 * Inline PDF reader for the Banshabali, built on PDF.js's own viewer component
 * (lazy page rendering, canvas limits, text layer). The legacy build is used
 * for the widest browser support, older iOS/Android WebViews included: native
 * PDF embedding doesn't work on most phones (Android shows nothing, iOS only
 * the first page).
 *
 * Files are loaded with range requests (same-origin, see next.config.ts), so
 * a several-hundred-MB PDF opens after a few hundred KB and only the pages
 * read are fetched. Pinch (touch) and ctrl/⌘+wheel (trackpad) zoom the pages,
 * not the page chrome.
 */

type Status = "loading" | "ready" | "error";

const mb = (bytes: number) => Math.round(bytes / 1e6).toLocaleString();

// iOS Safari refuses canvases above 16.7 MP; PDF.js then draws the zoomed detail separately.
const MAX_CANVAS_PIXELS = 2 ** 24;

export function PdfReader({versions, initialId, backHref}: {versions: DownloadVersion[]; initialId: string; backHref: string}) {
    const t = useTranslations("reader");
    const containerRef = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<PDFViewer | null>(null);
    const [ready, setReady] = useState(false);
    const [activeId, setActiveId] = useState(initialId);
    const [status, setStatus] = useState<Status>("loading");
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(0);
    const [pageInput, setPageInput] = useState("1");
    const [progress, setProgress] = useState<{loaded: number; total: number} | null>(null);
    const [slow, setSlow] = useState(false);
    const active = versions.find((v) => v.id === activeId) ?? versions[0];

    // The reader owns the whole tab: no page scroll (or rubber-banding) behind it.
    useEffect(() => {
        const root = document.documentElement;
        const previous = root.style.overflow;
        root.style.overflow = "hidden";
        return () => {
            root.style.overflow = previous;
        };
    }, []);

    // One PDF.js viewer for the lifetime of the reader; documents are swapped into it.
    useEffect(() => {
        const container = containerRef.current!;
        let cancelled = false;
        let cleanup = () => {};
        (async () => {
            const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
            pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
            // pdf_viewer.mjs reads globalThis.pdfjsLib, which pdf.mjs sets: import it second.
            const {EventBus, PDFLinkService, PDFViewer} = await import("pdfjs-dist/legacy/web/pdf_viewer.mjs");
            if (cancelled) return;

            const eventBus = new EventBus();
            const linkService = new PDFLinkService({eventBus});
            const viewer = new PDFViewer({container, eventBus, linkService, maxCanvasPixels: MAX_CANVAS_PIXELS, removePageBorders: true});
            linkService.setViewer(viewer);
            viewerRef.current = viewer;

            eventBus.on("pagesinit", () => {
                viewer.currentScaleValue = window.innerWidth < 768 ? "page-width" : "auto";
                setPages(viewer.pagesCount);
                setStatus("ready");
            });
            eventBus.on("pagechanging", ({pageNumber}: {pageNumber: number}) => {
                setPage(pageNumber);
                setPageInput(String(pageNumber));
            });

            // Keep fit-to-width/auto when the window or phone rotates.
            const onResize = () => {
                const preset = viewer.currentScaleValue;
                if (["page-width", "auto", "page-fit"].includes(preset)) viewer.currentScaleValue = preset;
            };
            window.addEventListener("resize", onResize);

            // Pinch to zoom the pages around the fingers (touch-action on the container stops the browser zooming the UI).
            let distance = 0;
            let factor = 1;
            const spread = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
            const onTouchStart = (e: TouchEvent) => {
                if (e.touches.length === 2) {
                    distance = spread(e);
                    factor = 1;
                }
            };
            const onTouchMove = (e: TouchEvent) => {
                if (e.touches.length !== 2 || !distance) return;
                e.preventDefault();
                const next = spread(e);
                factor *= next / distance;
                distance = next;
                const before = viewer.currentScale;
                const origin = [(e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2];
                viewer.updateScale({scaleFactor: factor, origin, drawingDelay: 300});
                // PDF.js rounds the scale to 0.01: carry small movements over until they add up.
                if (viewer.currentScale !== before) factor = 1;
            };
            const onTouchEnd = (e: TouchEvent) => {
                if (e.touches.length < 2) distance = 0;
            };
            // Trackpad pinch arrives as ctrl+wheel; ⌘/ctrl+wheel zooms with a mouse.
            const onWheel = (e: WheelEvent) => {
                if (!e.ctrlKey && !e.metaKey) return;
                e.preventDefault();
                viewer.updateScale({scaleFactor: Math.exp(-e.deltaY / 100), origin: [e.clientX, e.clientY], drawingDelay: 300});
            };
            container.addEventListener("touchstart", onTouchStart, {passive: true});
            container.addEventListener("touchmove", onTouchMove, {passive: false});
            container.addEventListener("touchend", onTouchEnd, {passive: true});
            container.addEventListener("wheel", onWheel, {passive: false});

            cleanup = () => {
                window.removeEventListener("resize", onResize);
                container.removeEventListener("touchstart", onTouchStart);
                container.removeEventListener("touchmove", onTouchMove);
                container.removeEventListener("touchend", onTouchEnd);
                container.removeEventListener("wheel", onWheel);
                viewer.cleanup();
            };
            setReady(true);
        })().catch((error) => {
            console.error("[pdf-reader] viewer failed to start", error);
            setStatus("error");
        });
        return () => {
            cancelled = true;
            cleanup();
            viewerRef.current = null;
        };
    }, []);

    // Load the selected version (and drop the previous one, network included).
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!ready || !viewer) return;
        let task: PDFDocumentLoadingTask | null = null;
        let cancelled = false;
        setStatus("loading");
        setProgress(null);
        setSlow(false);
        // Well-built PDFs open in a second or two; past that, offer the download alongside the progress.
        const slowTimer = setTimeout(() => setSlow(true), 4000);
        setPages(0);
        setPage(1);
        setPageInput("1");
        (async () => {
            const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
            // No streaming or prefetch: fetch only the ranges the visible pages need.
            task = pdfjs.getDocument({url: active.file, disableStream: true, disableAutoFetch: true, rangeChunkSize: 512 * 1024});
            task.onProgress = ({loaded, total}: {loaded: number; total: number}) => {
                if (!cancelled && total) setProgress({loaded, total});
            };
            const doc = await task.promise;
            if (cancelled) return;
            viewer.setDocument(doc);
            viewer.linkService.setDocument(doc);
            viewer.container.scrollTo(0, 0);
        })().catch((error) => {
            if (cancelled) return;
            console.error("[pdf-reader] could not open", active.file, error);
            setStatus("error");
        });
        return () => {
            cancelled = true;
            clearTimeout(slowTimer);
            void task?.destroy();
        };
    }, [ready, active.file]);

    function selectVersion(id: string) {
        if (id === activeId) return;
        setActiveId(id);
        const url = new URL(window.location.href);
        url.searchParams.set("v", id);
        window.history.replaceState(null, "", url);
    }

    function goTo(value: string) {
        const n = Number(value);
        const viewer = viewerRef.current;
        if (viewer && Number.isInteger(n) && n >= 1 && n <= pages) viewer.currentPageNumber = n;
        else setPageInput(String(page));
    }

    const zoom = (steps: number) => viewerRef.current?.updateScale({steps});
    const iconButton = "grid size-10 shrink-0 place-items-center rounded-full text-foreground hover:bg-muted disabled:opacity-40";

    return (
        // Covers the site header and footer: in its own tab the reader is the whole page.
        <div className="fixed inset-0 z-[70] flex flex-col bg-background">
            <header className="flex flex-col gap-1 border-b border-border px-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1 sm:px-4">
                <div className="flex items-center gap-2">
                    <Link href={backHref} className={iconButton} aria-label={t("back")}>
                        <ArrowLeft className="size-5" aria-hidden/>
                    </Link>
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate text-small font-semibold">{active.title}</h1>
                        <p className="truncate text-meta text-muted-foreground">{[active.date, active.size].filter(Boolean).join(" · ")}</p>
                    </div>
                    {/* Secondary: reading is the point of this page. */}
                    <a href={active.href} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-3 text-small font-semibold text-foreground hover:bg-muted" aria-label={`${t("download")}: ${active.title}`}>
                        <Download className="size-4" aria-hidden/>
                        <span className="hidden sm:inline">{t("download")}</span>
                    </a>
                </div>
                {versions.length > 1 && (
                    <div role="tablist" aria-label={t("versions")} className="-mx-2 flex gap-1 overflow-x-auto px-2 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
                        {versions.map((v) => (
                            <button
                                key={v.id}
                                type="button"
                                role="tab"
                                aria-selected={v.id === active.id}
                                aria-controls="pdf-pages"
                                onClick={() => selectVersion(v.id)}
                                className={cn(
                                    "shrink-0 rounded-full px-4 py-2 text-small font-semibold whitespace-nowrap",
                                    v.id === active.id ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                )}
                            >
                                {v.title}
                            </button>
                        ))}
                    </div>
                )}
            </header>

            <div className="relative flex-1 bg-muted">
                {/* PDF.js needs an absolutely positioned scroll container with a .pdfViewer child. */}
                <div
                    ref={containerRef}
                    id="pdf-pages"
                    role="tabpanel"
                    aria-label={active.title}
                    aria-busy={status === "loading"}
                    tabIndex={0}
                    className="absolute inset-0 overflow-auto overscroll-contain [touch-action:pan-x_pan-y] focus:outline-none"
                >
                    <div className="pdfViewer py-2"/>
                </div>

                {status === "loading" && (
                    <div className="absolute inset-0 grid place-items-center p-6">
                        <div role="status" className="flex w-full max-w-xs flex-col items-center gap-3 rounded-2xl bg-background px-5 py-4 text-center text-small shadow-sm">
                            <p className="flex items-center gap-2 font-semibold">
                                <Loader2 data-motion className="size-4 motion-safe:animate-spin" aria-hidden/> {t("loading")}
                            </p>
                            {/* Bytes fetched so far: an unoptimized file has to be read almost entirely before its first page. */}
                            {slow && progress && (
                                <>
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                        <div className="h-full rounded-full bg-primary transition-[width]" style={{width: `${Math.min(100, (progress.loaded / progress.total) * 100)}%`}}/>
                                    </div>
                                    <p className="text-meta text-muted-foreground tabular-nums">{t("progress", {loaded: mb(progress.loaded), total: mb(progress.total)})}</p>
                                </>
                            )}
                            {slow && (
                                <>
                                    <p className="text-meta text-muted-foreground">{t("slow")}</p>
                                    <a href={active.href} className="inline-flex h-9 items-center gap-2 rounded-full px-4 font-semibold hover:bg-muted">
                                        <Download className="size-4" aria-hidden/> {t("download")}
                                    </a>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {status === "error" && (
                    <div className="absolute inset-0 grid place-items-center p-6">
                        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
                            <p>{t("error")}</p>
                            <div className="flex flex-wrap justify-center gap-2">
                                <a href={active.file} target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-small font-semibold text-background">
                                    <ExternalLink className="size-4" aria-hidden/> {t("open_original")}
                                </a>
                                <a href={active.href} className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-small font-semibold hover:bg-background">
                                    <Download className="size-4" aria-hidden/> {t("download")}
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                {status === "ready" && (
                    <div
                        role="toolbar"
                        aria-label={t("toolbar")}
                        className="absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto flex w-fit items-center gap-1 rounded-full bg-background/95 p-1 shadow-lg ring-1 ring-border backdrop-blur"
                    >
                        <button type="button" className={iconButton} onClick={() => zoom(-1)} aria-label={t("zoom_out")}>
                            <Minus className="size-4" aria-hidden/>
                        </button>
                        <button type="button" className={iconButton} onClick={() => viewerRef.current && (viewerRef.current.currentScaleValue = "page-width")} aria-label={t("fit_width")}>
                            <MoveHorizontal className="size-4" aria-hidden/>
                        </button>
                        <button type="button" className={iconButton} onClick={() => zoom(1)} aria-label={t("zoom_in")}>
                            <Plus className="size-4" aria-hidden/>
                        </button>
                        <span className="mx-1 h-6 w-px bg-border" aria-hidden/>
                        <form
                            className="flex items-center gap-1.5 pr-3 text-small"
                            onSubmit={(e) => {
                                e.preventDefault();
                                goTo(pageInput);
                            }}
                        >
                            <label htmlFor="pdf-page" className="sr-only">{t("page")}</label>
                            <input
                                id="pdf-page"
                                inputMode="numeric"
                                enterKeyHint="go"
                                value={pageInput}
                                onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ""))}
                                onBlur={() => goTo(pageInput)}
                                // 16px: smaller text makes iOS zoom the whole page on focus.
                                className="h-9 w-14 rounded-full bg-muted text-center text-base tabular-nums outline-none focus:ring-2 focus:ring-ring"
                            />
                            <span className="whitespace-nowrap text-muted-foreground tabular-nums">/ {pages}</span>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
