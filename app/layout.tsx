import type {ReactNode} from "react";

// Pass-through root layout. The real <html>/<body> live in:
//   app/[locale]/layout.tsx  – public site (ne / en)
//   app/studio/layout.tsx    – Sanity Studio
//   app/cms/layout.tsx       – CMS login
// globals.css is imported by the site and CMS layouts only, so Tailwind's
// reset never touches the Studio UI.
export default function RootLayout({children}: {children: ReactNode}) {
    return children;
}
