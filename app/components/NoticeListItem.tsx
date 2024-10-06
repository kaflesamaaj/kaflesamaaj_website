'use client'

import {useTranslations} from "next-intl";
import {Link} from "@nextui-org/link";

export function NoticeListItem() {
    const t = useTranslations();
    return (
        <Link href={"/"}
              className={"flex items-start gap-3 lg:min-w-[400px] w-full hover:p-0 md:max-w-[350px] bg-white border-transparent border-2 hover:scale-105 hover:border-transparent hover:shadow-2xl hover:border-2 p-2 md:p-4 md:px-6 rounded-2xl group transition-all text-inherit"}>
            {/*<div className={"w-10 h-10 rounded-full bg-green-300 overflow-hidden"}>*/}
            {/*</div>*/}
            <div
                className={"w-24 h-24 flex-shrink-0 rounded-full bg-gray-300 overflow-hidden transition-all group-hover:mt-[-20px] group-hover:ml-[-10px] group-hover:shadow-xl"}>
                <img src="https://picsum.photos/200/300" alt=""
                     className={"w-full h-full object-cover group-hover:scale-110 transition-all"}/>
            </div>
            <div className={"flex flex-col gap-3 group-hover:p-4 transition-all"}>
                <h1 className={"text-lg text-ellipsis group-hover:font-bold line-clamp-2"}>समाजको २०औं वार्षिक साधारणसभा
                    तथा ९औं अधिवेशन पुस
                    ३ गते</h1>
                <div className="flex items-center justify-between opacity-50 group-hover:opacity-100">
                    <p className={"text-sm"}>July 10, 2022</p>
                    {/*<div className={"text-sm text-gray-500 px-2 bg-gray-50 rounded-full"}>No attachments</div>*/}
                    <div className={"text-sm text-primary  px-2 bg-purple-200 rounded-full"}>2 Files</div>
                </div>
                {/*<p className={"text-sm"}>*/}
                {/*    No attachments*/}
                {/*</p>*/}
            </div>
        </Link>
    )
}