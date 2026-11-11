import {getTranslations} from "next-intl/server";
import {Languages} from "lucide-react";
import type {Locale} from "@/i18n/routing";

/** Shown on English pages whose body only exists in Nepali. */
export async function TranslationNote({locale, bodyLocale}: {locale: Locale; bodyLocale: Locale}) {
    if (locale === bodyLocale) return null;
    const t = await getTranslations("common");
    return (
        <p className="mb-8 flex items-center gap-2 text-small font-medium text-cool" lang="en">
            <Languages className="size-4 shrink-0" aria-hidden/> {t("nepali_only")}
        </p>
    );
}
