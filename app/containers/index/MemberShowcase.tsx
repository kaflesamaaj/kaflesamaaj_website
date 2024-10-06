"use client"
import {useTranslations} from "next-intl";
import {MemberItem} from "../../components/MemberItem";
import {Link} from "@nextui-org/link";
import {Button} from "@nextui-org/button";
import {ExternalLink} from "lucide-react";

export const MemberShowcase = () => {
    const t = useTranslations();
    return (
        <div className={"flex flex-col gap-4 md:p-10"}>
            <div className={"flex items-center justify-center"}>
                <h1 className={"text-4xl font-bold"}>{t('central_committee')}</h1>
            </div>
            <div className="flex flex-items justify-center gap-3 flex-wrap">
                <MemberItem/>
                <MemberItem/>
                <MemberItem/>
                <MemberItem/>
                <MemberItem/>
            </div>
            <div className={"flex items-center justify-center"}>
                <Button as={Link} endContent={<ExternalLink/>} size={"lg"} color={"primary"} href="/committees">
                    {t('view_all_committees')}
                </Button>
            </div>
        </div>
    )
}