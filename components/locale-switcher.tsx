"use client";

import {useLocale, useTranslations} from "next-intl";
import {Check, Languages} from "lucide-react";
import {Link, usePathname} from "@/i18n/navigation";
import {localeMeta, routing} from "@/i18n/routing";
import {Button} from "@/components/ui/button";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";

/**
 * Language menu. Each option is a real <a href="/en/…" hreflang="en"> link to
 * the same page in the other language, so it works without JavaScript and
 * search engines can follow it.
 */
export function LocaleSwitcher() {
    const t = useTranslations("language");
    const locale = useLocale();
    const pathname = usePathname();

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5" aria-label={t("switch_to")}>
                    <Languages className="size-4"/>
                    <span className="font-semibold">{localeMeta[locale].short}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuLabel>{t("label")}</DropdownMenuLabel>
                <DropdownMenuSeparator/>
                {routing.locales.map((l) => (
                    <DropdownMenuItem key={l} asChild>
                        <Link href={pathname} locale={l} hrefLang={localeMeta[l].hreflang} lang={localeMeta[l].hreflang} aria-current={l === locale ? "true" : undefined}>
                            <span className="flex-1">{localeMeta[l].label}</span>
                            {l === locale && <Check className="size-4 text-primary"/>}
                        </Link>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
