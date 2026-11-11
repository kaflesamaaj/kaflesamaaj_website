import type {ReactNode} from "react";
import {getTranslations} from "next-intl/server";
import {ChevronRight} from "lucide-react";
import {Link} from "@/i18n/navigation";
import {cn} from "@/lib/utils";

export function Container({className, children}: {className?: string; children: ReactNode}) {
    return <div className={cn("mx-auto w-full max-w-7xl px-4 md:px-6", className)}>{children}</div>;
}

export interface Crumb {
    label: string;
    href?: string;
}

/**
 * Inner-page header on a tinted band: breadcrumbs, title, optional lead text
 * and an optional slot (meta, actions) underneath.
 */
export async function PageHeader({title, description, crumbs = [], children}: {title: string; description?: string | null; crumbs?: Crumb[]; children?: ReactNode}) {
    const t = await getTranslations("nav");
    const trail: Crumb[] = [{label: t("home"), href: "/"}, ...crumbs];

    return (
        <div className="bg-wash">
            <Container className="flex flex-col pt-24 pb-10 md:pt-32 md:pb-16">
                <nav aria-label={t("breadcrumb")}>
                    <ol className="flex flex-wrap items-center gap-1 text-meta text-muted-foreground">
                        {trail.map((c, i) => (
                            <li key={`${c.label}-${i}`} className="flex items-center gap-1">
                                {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden/>}
                                {c.href ? (
                                    <Link href={c.href} className="hover:text-foreground hover:underline">
                                        {c.label}
                                    </Link>
                                ) : (
                                    <span aria-current="page" className="text-foreground/80">
                                        {c.label}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>
                </nav>
                <h1 className="mt-5 max-w-4xl text-h1">{title}</h1>
                {description && <p className="mt-4 max-w-2xl text-lead text-muted-foreground">{description}</p>}
                {children && <div className="mt-6">{children}</div>}
            </Container>
        </div>
    );
}

/** Kept for existing callers: header band + content container. */
export async function PageShell({title, description, crumbs, children}: {title: string; description?: string; crumbs?: Crumb[]; children?: ReactNode}) {
    return (
        <>
            <PageHeader title={title} description={description} crumbs={crumbs ?? [{label: title}]}/>
            <Container className="py-10 md:py-14">{children}</Container>
        </>
    );
}

/**
 * Section title row. The optional eyebrow names the area, the title says what
 * is in it, the description adds one line of context. The action (usually a
 * ViewAllLink) sits on the title's baseline.
 */
export function SectionHeader({title, eyebrow, description, action, id, className}: {title: string; eyebrow?: string; description?: string; action?: ReactNode; id?: string; className?: string}) {
    return (
        <div className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-3", className)}>
            <div className="flex max-w-2xl flex-col gap-3">
                {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                <h2 id={id} className="text-h2">
                    {title}
                </h2>
                {description && <p className="text-lead text-muted-foreground">{description}</p>}
            </div>
            {action && <div className="pb-1.5">{action}</div>}
        </div>
    );
}

export function ViewAllLink({href, children}: {href: string; children: ReactNode}) {
    return (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-small font-semibold text-primary hover:underline hover:underline-offset-4">
            {children} <ChevronRight className="size-4" aria-hidden/>
        </Link>
    );
}

export function EmptyState({children}: {children: ReactNode}) {
    return <p className="py-16 text-center text-lead text-muted-foreground">{children}</p>;
}
