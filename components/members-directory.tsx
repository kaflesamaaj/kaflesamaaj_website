"use client";

import {useDeferredValue, useMemo, useState} from "react";
import Image from "next/image";
import {useTranslations} from "next-intl";
import {Search, UserRound} from "lucide-react";
import {Link} from "@/i18n/navigation";
import type {Person} from "@/lib/content";
import {normalize} from "@/lib/search";


/** Searchable member list. Filtering is instant and happens in the browser. */
export function MembersDirectory({members}: {members: Person[]}) {
    const t = useTranslations("members");
    const [query, setQuery] = useState("");
    const deferred = useDeferredValue(query);

    const index = useMemo(() => members.map((m) => ({m, key: normalize(m.name)})), [members]);
    const results = useMemo(() => {
        const q = normalize(deferred);
        return q ? index.filter((i) => i.key.includes(q)).map((i) => i.m) : members;
    }, [deferred, index, members]);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="relative block w-full sm:max-w-md">
                    <span className="sr-only">{t("search")}</span>
                    <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden/>
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t("search")}
                        className="h-13 w-full rounded-full bg-surface pr-5 pl-12 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    />
                </label>
                <p className="text-muted-foreground" aria-live="polite">
                    {t("count", {count: results.length})}
                </p>
            </div>

            {results.length === 0 ? (
                <p className="py-16 text-center text-lead text-muted-foreground">{t("no_results", {query})}</p>
            ) : (
                <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((m) => (
                        <li key={m.slug}>
                            <Link href={`/people/${m.slug}`} className="group flex items-center gap-4 rounded-2xl py-3">
                                <span className="relative size-16 shrink-0 overflow-hidden rounded-full bg-icon">
                                    {m.photo?.url ? (
                                        <Image src={m.photo.url} alt="" fill sizes="64px" className="object-cover"/>
                                    ) : (
                                        <UserRound className="absolute inset-0 m-auto size-8 text-primary/50" aria-hidden/>
                                    )}
                                </span>
                                <span className="flex min-w-0 flex-col">
                                    <span className="truncate text-body leading-[var(--lh-title)] font-semibold group-hover:text-primary">{m.name}</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
