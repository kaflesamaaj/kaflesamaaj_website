'use client'
import {useTranslations} from "next-intl";

export function KafleSurnameIntro() {
    const ld = useTranslations();
    return (
        <>
            <div className={"md:min-h-[90vh] flex flex-col-reverse md:flex-row-reverse gap-3 w-full h-full shadow-2xl"}
                 style={{
                     backgroundImage: "url('/assets/graphics/graphics.webp')",
                     backgroundSize: "cover",
                     backgroundRepeat: "no-repeat",
                     backgroundPosition: "bottom center"
                 }}>
                <div className="flex-1 flex">
                    <div className="h-full">
                        {/*<img src="/assets/graphics/graphics.webp" alt="Kafle Banshabali Cover"*/}
                        {/*     className={"h-full object-cover"}/>*/}
                        <div className="flex-1 flex from-white via-white md:to-transparent to-[#ffffffaa] bg-gradient-to-b h-full w-full">
                            <div
                                className="flex flex-col gap-3 p-6 md:p-8  items-center py-20 h-full w-full">
                                <h1 className={"text-4xl md:text-6xl font-bold md:text-center text-black md:px-10"}>
                                    {ld('landing.kafle_history_title')}
                                </h1>
                                <p className={"md:text-center text-black md:text-xl md:px-20"}>
                                    {ld('landing.kafle_history_description')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}