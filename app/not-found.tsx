import Link from "next/link";
import "./globals.css";

// Fallback for requests that don't match any locale (e.g. /fr/…).
export default function GlobalNotFound() {
    return (
        <html lang="ne">
            <body className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
                <h1 className="text-3xl font-bold">404</h1>
                <p>पृष्ठ फेला परेन · Page not found</p>
                <Link className="text-primary underline underline-offset-4" href="/ne">
                    गृहपृष्ठ · Home
                </Link>
            </body>
        </html>
    );
}
