"use client";

import {useTranslations} from "next-intl";
import {ChevronDown} from "lucide-react";
import {Link, usePathname} from "@/i18n/navigation";
import {isActive, MAIN_NAV} from "@/lib/navigation";
import {cn} from "@/lib/utils";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";

const itemClass = "inline-flex h-10 cursor-pointer items-center gap-1 rounded-full px-3.5 text-small font-medium text-foreground/75 hover:text-foreground";

/** Desktop navigation bar: four menus, each opening its pages. Nothing animates. */
export function NavLinks() {
    const t = useTranslations("nav");
    const pathname = usePathname();

    return (
        <ul className="flex items-center gap-0.5">
            {MAIN_NAV.map((group) => {
                const active = group.items.some((i) => isActive(pathname, i.href));
                return (
                    <li key={group.key}>
                        <DropdownMenu modal={false}>
                            <DropdownMenuTrigger className={cn(itemClass, "outline-none data-[state=open]:bg-surface", active && "bg-primary-soft text-primary-soft-foreground")}>
                                {t(group.key)}
                                <ChevronDown className="size-4 opacity-60" aria-hidden/>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" sideOffset={6} className="min-w-52 rounded-xl p-1.5">
                                {group.items.map((item) => (
                                    <DropdownMenuItem key={item.key} asChild className="cursor-pointer rounded-lg px-3 py-2 text-small">
                                        <Link href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className="aria-[current=page]:font-semibold aria-[current=page]:text-primary">
                                            {t(item.key)}
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </li>
                );
            })}
        </ul>
    );
}
