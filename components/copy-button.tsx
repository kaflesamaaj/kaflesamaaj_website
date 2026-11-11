"use client";

import {useState} from "react";
import {Check, Copy} from "lucide-react";

/** Copies `value` to the clipboard; the label switches instantly to the confirmation. */
export function CopyButton({value, label, copiedLabel}: {value: string; label: string; copiedLabel: string}) {
    const [copied, setCopied] = useState(false);
    return (
        <button
            type="button"
            onClick={async () => {
                try {
                    await navigator.clipboard.writeText(value);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                } catch {
                    /* clipboard blocked — the number is still selectable */
                }
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-4 text-small font-semibold text-white hover:bg-white/25"
        >
            {copied ? <Check className="size-4" aria-hidden/> : <Copy className="size-4" aria-hidden/>}
            <span aria-live="polite">{copied ? copiedLabel : label}</span>
        </button>
    );
}
