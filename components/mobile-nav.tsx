"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import {Heart, Menu, Network} from "lucide-react";
import {Link, usePathname} from "@/i18n/navigation";
import {BANSHABALI_PAGE, isActive, MAIN_NAV, type NavLink} from "@/lib/navigation";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger} from "@/components/ui/sheet";

/**
 * Full-height menu for small screens. Every page is visible at once
 * (no nested accordions), grouped under small headings.
 */
export function MobileNav() {
    const t = useTranslations();
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    const linkClass = (href: string) =>
        cn("flex min-h-11 items-center rounded-lg px-3 text-title font-medium hover:bg-surface", isActive(pathname, href) ? "bg-primary-soft text-primary-soft-foreground" : "text-foreground/85");

    const renderLink = (item: NavLink) => (
        <li key={item.key}>
            <Link href={item.href} onClick={() => setOpen(false)} aria-current={isActive(pathname, item.href) ? "page" : undefined} className={linkClass(item.href)}>
                {t(`nav.${item.key}`)}
            </Link>
        </li>
    );

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="size-10 lg:hidden" aria-label={t("nav.open_menu")}>
                    <Menu className="size-6"/>
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] max-w-sm gap-0 overflow-y-auto p-0">
                <SheetHeader className="px-5 pt-5 pb-2">
                    <SheetTitle className="text-title font-bold">{t("metadata.site_name")}</SheetTitle>
                </SheetHeader>
                <nav aria-label={t("nav.main_navigation")} className="flex flex-col gap-5 px-3 pb-8">
                    <ul className="flex flex-col">
                        <li>
                            <Link href="/" onClick={() => setOpen(false)} className={cn(linkClass("/"), pathname !== "/" && "bg-transparent text-foreground/85")}>
                                {t("nav.home")}
                            </Link>
                        </li>
                    </ul>
                    {MAIN_NAV.map((group) => (
                        <div key={group.key} className="flex flex-col gap-1">
                            <p className="px-3 text-meta font-semibold text-muted-foreground">{t(`nav.${group.key}`)}</p>
                            <ul className="flex flex-col">{group.items.map(renderLink)}</ul>
                        </div>
                    ))}
                    <div className="flex flex-col gap-2 px-1">
                        <Button asChild size="lg" className="h-12 rounded-xl text-base">
                            <Link href={BANSHABALI_PAGE} onClick={() => setOpen(false)}>
                                <Network/> {t("nav.digital_banshabali")}
                            </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-primary/30 text-base text-primary hover:bg-primary-soft hover:text-primary">
                            <Link href="/donate" onClick={() => setOpen(false)}>
                                <Heart/> {t("nav.donate")}
                            </Link>
                        </Button>
                    </div>
                </nav>
            </SheetContent>
        </Sheet>
    );
}
