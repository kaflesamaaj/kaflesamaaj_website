import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {cn} from "@/lib/utils";

interface BanshawaliBookProps {
    /** Text printed on the spine. */
    spine: string;
    /** When set, the book opens this page (the Banshabali reader) in a new tab. */
    href?: string;
    /** Accessible name for the link. */
    label?: string;
    className?: string;
}

/**
 * The printed Banshawali as a standing 3D book, built with CSS transforms
 * (see `.book3d` in app/globals.css). It is tilted so the spine and the top
 * edge of the pages show, and casts a shadow on the floor. Static: no motion.
 */
export function BanshawaliBook({spine, href, label, className}: BanshawaliBookProps) {
    const book = (
        <span className="book3d-scene">
            <span className="book3d" aria-hidden>
                <span className="book3d-shadow"/>
                <span className="book3d-face book3d-back"/>
                <span className="book3d-face book3d-pages"/>
                <span className="book3d-face book3d-top"/>
                <span className="book3d-face book3d-spine">
                    <span className="book3d-spine-title">{spine}</span>
                </span>
                <span className="book3d-face book3d-front">
                    <Image src="/assets/banshabali/kafle_cover.webp" alt="" fill sizes="(min-width: 768px) 216px, 180px" className="object-cover"/>
                    <span className="book3d-gloss"/>
                </span>
            </span>
        </span>
    );

    if (!href) return <div className={cn("w-fit", className)}>{book}</div>;
    return (
        <Link href={href} target="_blank" aria-label={label} className={cn("block w-fit rounded-xl", className)}>
            {book}
        </Link>
    );
}
