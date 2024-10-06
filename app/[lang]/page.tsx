import {Metadata} from "next";
import {Carousel} from "../components/Carousel";
import {Locale} from "../../i18n-config";
import {KafleSurnameIntro} from "../containers/index/KafleSurnameIntro";
import {MemberShowcase} from "../containers/index/MemberShowcase";
import {BanshabaliIntro} from "../containers/index/BanshabaliIntro";
import {ContactUsSection} from "../containers/index/ContactUs";
import {DigitalBanshabaliIntro} from "../containers/index/DigitalBanshabaliIntro";
import {WantToJoinDigitalBanshabali} from "../containers/index/WantToJoinDigitalBanshabali";
import {NoticeListItem} from "../components/NoticeListItem";
import {getDictionary} from "../../get-dictionary";
import {Link} from "@nextui-org/link";
import {Button} from "@nextui-org/button";
import {ExternalLink, LucideBell} from "lucide-react";


export const metadata: Metadata = {
    title: 'Kafle Samaaj',
    description: 'Kafle Samaaj',
}
export default async function IndexPage({
                                            params: {lang},
                                        }: {
    params: { lang: Locale };
}) {
    const ld = await getDictionary(lang);
    return (
        <>
            <div className={"flex flex-col w-full"}>
                {/*<div className={"bg-purple-200  rounded-b-2xl text-black flex items-center gap-4"}>*/}
                {/*    <span*/}
                {/*        className={"font-bold text-white px-5 py-2 sticky left-0 rounded-r-full bg-primary"}>Highlights</span>*/}
                {/*</div>*/}
                <div className={"flex w-full md:flex-row flex-col gap-2 mx-auto md:p-2"}>
                    <div className="w-full mx-auto md:rounded-2xl overflow-hidden">
                        <Carousel/>
                    </div>
                    {/*<HomeNotice/>*/}
                </div>
                <br/>
                <div className="flex flex-col gap-3 max-w-7xl mx-auto">
                    <div className={'flex items-center justify-center flex-col gap-2'}>
                        <h1 className="text-center text-4xl font-bold flex items-center gap-3"><LucideBell
                            size={"32"}/> {ld.notices}</h1>
                    </div>
                    <div className={"flex-wrap flex items-center justify-center gap-3 p-3"}>
                        <NoticeListItem/>
                        <NoticeListItem/>
                        <NoticeListItem/>
                        <NoticeListItem/>
                        <NoticeListItem/>
                        <NoticeListItem/>
                    </div>
                    <div className={"flex items-center justify-center"}>
                        <Button as={Link} endContent={<ExternalLink/>} size={"lg"} color={"primary"} href="/committees">
                            {/*{t('view_all_committees')}*/}
                            View All Notices
                        </Button>
                    </div>
                </div>
                <br/>
                <DigitalBanshabaliIntro/>
                <WantToJoinDigitalBanshabali/>
                <BanshabaliIntro/>
                <br/>
                <br/>
                <KafleSurnameIntro/>
                <br/>
                <MemberShowcase/>
                <br/>
                <ContactUsSection/>
            </div>
        </>
    );
}
