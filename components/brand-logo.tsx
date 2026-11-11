import Image from "next/image";
import {cn} from "@/lib/utils";

interface BrandLogoProps {
    label?: string;
    size?: number;
    className?: string;
}

/**
 * Latin-script names ("Kafle Samaaj") are set as a wordmark: all capitals,
 * first word bold, the rest light. Devanagari has no case, so it stays as is.
 */
function Wordmark({label}: {label: string}) {
    if (!/[A-Za-z]/.test(label)) {
        return <span className="text-xl leading-none font-bold whitespace-nowrap md:text-[1.35rem]">{label}</span>;
    }
    const [first, ...rest] = label.split(" ");
    return (
        <span className="text-lg leading-none tracking-wide whitespace-nowrap uppercase md:text-xl">
            <span className="font-bold">{first}</span>
            {rest.length > 0 && <span className="font-light"> {rest.join(" ")}</span>}
        </span>
    );
}

/** Kafle Samaaj seal. It sits on a white disc so it stays legible in dark mode. */
export function BrandLogo({label, size = 36, className}: BrandLogoProps) {
    return (
        <span className={cn("flex items-center gap-2.5", className)}>
            <span className="grid shrink-0 place-items-center rounded-full bg-white p-0.5" style={{width: size, height: size}}>
                <Image src="/assets/brand_icons/Brand.png" alt="" width={117} height={116} className="h-full w-full object-contain" priority/>
            </span>
            {label && <Wordmark label={label}/>}
        </span>
    );
}
