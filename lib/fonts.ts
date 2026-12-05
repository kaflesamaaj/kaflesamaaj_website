import {Akshar, Mukta, Noto_Serif_Devanagari} from "next/font/google";

/** The site's text face (variable, 300–700). */
export const akshar = Akshar({
    subsets: ["latin", "devanagari"],
    variable: "--font-akshar",
    display: "swap",
});

/** The previous text face: still drawn into the family cards' images (components/family). */
export const mukta = Mukta({
    subsets: ["latin", "devanagari"],
    weight: ["300", "400", "500", "600", "700", "800"],
    variable: "--font-mukta",
    display: "swap",
    preload: false,
});

/** The Banshabali print's serif: the condolence / congratulation cards and their images. */
export const notoSerif = Noto_Serif_Devanagari({
    subsets: ["latin", "devanagari"],
    weight: ["400", "600", "700"],
    variable: "--font-noto-serif-devanagari",
    display: "swap",
    // Only the home page's family cards use it: no preload on every page.
    preload: false,
});
