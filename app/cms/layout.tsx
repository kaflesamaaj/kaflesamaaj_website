import type {Metadata} from "next";
import type {ReactNode} from "react";
import {ThemeProvider} from "@/components/theme-provider";
import "../globals.css";

export const metadata: Metadata = {
    title: "Kafle Samaaj CMS",
    robots: {index: false, follow: false},
};

export default function CmsLayout({children}: {children: ReactNode}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body>
                <ThemeProvider>{children}</ThemeProvider>
            </body>
        </html>
    );
}
