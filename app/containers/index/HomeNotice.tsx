'use client'

import {Bell, ExternalLink} from "lucide-react";
import {Link} from "@nextui-org/link";
import {NoticeListItem} from "../../components/NoticeListItem";
import {useTranslations} from "next-intl";

export function HomeNotice() {
    const t = useTranslations();
    return (
        <div
            className={"flex flex-col gap-3 overflow-y-auto bg-white md:h-[60vh] md:max-w-[500px] w-full rounded-2xl"}>
            <div className={"flex items-center justify-between bg-white sticky top-0 pr-2 border-b"}>
                <h1 className={"text-white font-bold  flex items-center gap-2 bg-primary px-4 py-3 rounded-t-2xl"}>
                    <Bell/> {t('notices')}</h1>
                <div>
                    <Link href={"/notices"} className={"flex items-center gap-3"}>{t('view_all_notices')}
                        <ExternalLink/> </Link>
                </div>
            </div>
            <div className="flex flex-col gap-4 p-3">
                <NoticeListItem/>
                <NoticeListItem/>
                <NoticeListItem/>
                <NoticeListItem/>
            </div>

        </div>
    )
}