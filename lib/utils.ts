import {clsx, type ClassValue} from "clsx";
import {extendTailwindMerge} from "tailwind-merge";

/*
 * The site's semantic type scale (app/globals.css) must be registered here,
 * otherwise tailwind-merge reads `text-h2` as a colour and drops it when a
 * real colour such as `text-primary` is merged in.
 */
const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            text: ["display", "h1", "h2", "h3", "lead", "title", "body", "small", "meta", "eyebrow"],
        },
    },
});

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
