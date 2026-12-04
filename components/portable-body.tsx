import Image from "next/image";
import {PortableText, type PortableTextComponents} from "@portabletext/react";
import type {Body} from "@/lib/content";
import {cn} from "@/lib/utils";

const components: PortableTextComponents = {
    types: {
        image: ({value}: {value: {url?: string; alt?: string | null}}) =>
            value?.url ? (
                <figure>
                    <Image src={value.url} alt={value.alt ?? ""} width={1200} height={800} sizes="(min-width: 768px) 68ch, 100vw" className="h-auto w-full rounded-xl bg-surface"/>
                    {value.alt && <figcaption className="mt-3 text-meta text-muted-foreground">{value.alt}</figcaption>}
                </figure>
            ) : null,
    },
    marks: {
        link: ({value, children}) => {
            const href: string = value?.href ?? "#";
            const external = /^https?:\/\//.test(href);
            return (
                <a href={href} {...(external ? {target: "_blank", rel: "noopener"} : {})}>
                    {children}
                </a>
            );
        },
    },
};

/** Rich text from Sanity or the migrated seed content. */
export function PortableBody({value, className}: {value: Body; className?: string}) {
    if (!value?.length) return null;
    return (
        <div className={cn("prose-content", className)}>
            <PortableText value={value as never} components={components}/>
        </div>
    );
}
