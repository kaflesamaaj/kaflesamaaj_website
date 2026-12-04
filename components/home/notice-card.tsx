import Image from "next/image";
import {useFormatter, useTranslations} from "next-intl";
import {Link} from "@/i18n/navigation";
import {Badge} from "@/components/ui/badge";

export interface NoticeCardProps {
    href: string;
    title: string;
    date: Date;
    imageUrl: string;
    fileCount: number;
}

export function NoticeCard({href, title, date, imageUrl, fileCount}: NoticeCardProps) {
    const t = useTranslations("common");
    const format = useFormatter();

    return (
        <Link
            href={href}
            className="group flex w-full items-start gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring md:max-w-md"
        >
            <div className="relative size-20 shrink-0 overflow-hidden rounded-full bg-muted">
                <Image src={imageUrl} alt="" fill sizes="80px" className="object-cover transition-transform group-hover:scale-110"/>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <h3 className="line-clamp-2 text-lg font-semibold group-hover:text-primary">{title}</h3>
                <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                    <time dateTime={date.toISOString()}>{format.dateTime(date, {dateStyle: "long"})}</time>
                    <Badge variant="secondary">{t("files", {count: fileCount})}</Badge>
                </div>
            </div>
        </Link>
    );
}
