import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {Button} from "@/components/ui/button";

export default async function NotFound() {
    const t = await getTranslations("not_found");
    return (
        <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 pt-40 pb-24 text-center">
            <p className="text-display text-primary">404</p>
            <h1 className="text-h2">{t("title")}</h1>
            <p className="text-lead text-muted-foreground">{t("description")}</p>
            <Button asChild>
                <Link href="/">{t("back_home")}</Link>
            </Button>
        </div>
    );
}
