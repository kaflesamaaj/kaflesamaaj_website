import {getTranslations} from "next-intl/server";
import {Heart, Network} from "lucide-react";
import {Link} from "@/i18n/navigation";
import {BANSHABALI_PAGE} from "@/lib/navigation";
import {BrandLogo} from "@/components/brand-logo";
import {NavLinks} from "@/components/nav-links";
import {LocaleSwitcher} from "@/components/locale-switcher";
import {ThemeToggle} from "@/components/theme-toggle";
import {MobileNav} from "@/components/mobile-nav";
import {Button} from "@/components/ui/button";
import {HeaderShell} from "@/components/header-shell";

export async function SiteHeader() {
    const t = await getTranslations();

    return (
        <HeaderShell>
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:h-18 md:px-6">
                <Link href="/" aria-label={t("nav.home")} className="mr-2 shrink-0 rounded-lg">
                    <BrandLogo label={t("metadata.site_name")}/>
                </Link>

                <nav aria-label={t("nav.main_navigation")} className="hidden flex-1 lg:block">
                    <NavLinks/>
                </nav>

                <div className="ml-auto flex items-center gap-1">
                    {/*
                      * Donate: the one warm call to action in the bar. A vermilion pill with a
                      * marigold heart "token", a soft glow in its own colour and a thin top
                      * highlight. Hover is an instant state change (the site has no motion):
                      * the heart tilts and grows, the pill deepens.
                      */}
                    <Link
                        href="/donate"
                        className="group tone-vermilion hidden h-10 shrink-0 items-center gap-2 rounded-full bg-tone pr-4 pl-1.5 text-small font-semibold whitespace-nowrap text-tone-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_8px_20px_-8px_var(--vermilion)] hover:bg-tone-ink dark:hover:bg-tone-soft dark:hover:text-tone-ink md:inline-flex"
                    >
                        <span className="tone-marigold grid size-7 place-items-center rounded-full bg-tone text-tone-fg shadow-[inset_0_-1px_0_rgb(0_0_0/0.12)] group-hover:scale-110 group-hover:-rotate-12">
                            <Heart className="size-3.5 fill-current" aria-hidden/>
                        </span>
                        {t("nav.donate")}
                    </Link>
                    <Button asChild className="hidden h-10 rounded-full px-5 has-[>svg]:px-5 text-small font-semibold sm:inline-flex">
                        <Link href={BANSHABALI_PAGE}>
                            <Network/> {t("nav.digital_banshabali")}
                        </Link>
                    </Button>
                    <LocaleSwitcher/>
                    <ThemeToggle/>
                    <MobileNav/>
                </div>
            </div>
        </HeaderShell>
    );
}
