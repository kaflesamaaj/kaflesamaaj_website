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
                      * Priority, left to right: Donate is tertiary (a quiet text link, desktop
                      * only; the mobile menu has it too), the Digital Banshabali is the one
                      * filled button in the bar.
                      */}
                    <Link
                        href="/donate"
                        className="hidden h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-small font-medium whitespace-nowrap text-foreground/70 hover:bg-surface hover:text-foreground lg:inline-flex"
                    >
                        <Heart className="size-4" aria-hidden/>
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
