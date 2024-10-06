"use client";

import {usePathname} from "next/navigation";
import Link from "next/link";
import {i18n, type Locale} from "../../i18n-config";
import {Globe} from "lucide-react";
import {useTranslations} from "next-intl";

export default function LocaleSwitcher() {
    const pathName = usePathname();
    const redirectedPathName = (locale: Locale) => {
        if (!pathName) return "/";
        const segments = pathName.split("/");
        segments[1] = locale;
        return segments.join("/");
    };

    const isActive = (locale: Locale) => {
        if (!pathName) return false;
        const segments = pathName.split("/");
        return segments[1] == locale;
    };

    const t = useTranslations();
    return (
        <div className={"flex gap-2 items-center px-2 py-1 border rounded-full"}>
            <div className={"flex items-center gap-2 opacity-70"}>
                <Globe color={"black"} size={16}/>
                <div className={"text-sm"}>{t('language')}</div>
            </div>
            <ul className={"flex gap-1 m-0 p-0 text-white"}>
                {i18n.locales.map((locale) => {
                    const active = isActive(locale)
                    return (
                        <li key={locale} className={`m-0 p-0`}>
                            <Link href={redirectedPathName(locale)}
                                  className={`text-black font-bold rounded-2xl h-6 w-6 text-xs flex items-center justify-center ${active ? 'border border-primary !text-white cursor-default' : 'hover:bg-gray-200'}`}>{i18n.emojis[locale]}</Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
