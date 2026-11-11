"use client";

import {useSyncExternalStore} from "react";
import {useTheme} from "next-themes";
import {useTranslations} from "next-intl";
import {Check, Monitor, Moon, Sun} from "lucide-react";
import {Button} from "@/components/ui/button";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";

type ThemeChoice = "light" | "dark" | "system";

const OPTIONS: {value: ThemeChoice; icon: typeof Sun}[] = [
    {value: "light", icon: Sun},
    {value: "dark", icon: Moon},
    {value: "system", icon: Monitor},
];

// true on the client, false during SSR — avoids a hydration mismatch on the checkmark
const useMounted = () => useSyncExternalStore(() => () => {}, () => true, () => false);

/** Light / dark / system switch. The change is instant (no transition). */
export function ThemeToggle() {
    const t = useTranslations("theme");
    const {theme, setTheme} = useTheme();
    const mounted = useMounted();

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-10" aria-label={t("toggle")} title={t("toggle")}>
                    <Sun className="size-5 dark:hidden"/>
                    <Moon className="hidden size-5 dark:block"/>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40 rounded-xl p-1.5">
                {OPTIONS.map(({value, icon: Icon}) => (
                    <DropdownMenuItem key={value} onSelect={() => setTheme(value)} className="rounded-lg px-3 py-2">
                        <Icon className="size-4"/>
                        <span className="flex-1">{t(value)}</span>
                        {mounted && theme === value && <Check className="size-4 text-primary"/>}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
