"use client"
import {Button, ButtonGroup} from "@nextui-org/button";
import {DocumentPdfIcon} from "@sanity/icons";
import {ChevronDown, LucideDownload} from "lucide-react";
import {Popover, PopoverContent, PopoverTrigger} from "@nextui-org/popover";
import {Link} from "@nextui-org/link";
import {useTranslations} from "next-intl";

export function BanshabaliIntro() {
    const t = useTranslations();
    return (
        <>
            <div className={"max-w-7xl w-full flex flex-col md:flex-row gap-3 mx-auto p-4 group"}>
                <div
                    className="flex-1 flex md:w-1/3 items-center justify-center md:group-hover:rotate-2 md:group-hover:scale-105 transition-all ">
                    <img src="/assets/banshabali/kafle_cover.webp" alt="Kafle Banshabali Tree Preview"
                         width={753} height={514}
                         className={"w-full md:w-72 md:h-96 object-cover rounded-2xl shadow-2xl"}/>
                </div>
                <div className="flex flex-col gap-3 pt-6 md:p-8 md:w-2/3 justify-center">
                    <h1 className={"text-4xl font-bold"}>
                        {t('book_banshabali.title')}
                    </h1>
                    {/*<img src="/assets/banshabali/tree.webp" alt="" className={"w-full object-cover block md:hidden "}/>*/}
                    <p>
                        {t('book_banshabali.description')}
                    </p>
                    <div className="flex gap-2 flex-col md:flex-row">
                        <ButtonGroup>
                            <Button startContent={<DocumentPdfIcon fontSize={30}/>} variant={"bordered"}
                                    radius={"full"}
                                    className={"inline-flex font-bold"} size={"lg"}>Download PDF</Button>
                            <Popover placement={"bottom-end"}>
                                <PopoverTrigger>
                                    <Button isIconOnly={true} startContent={<ChevronDown fontSize={30}/>}
                                            variant={"bordered"}
                                            radius={"full"}
                                            className={"inline-flex font-bold"} size={"lg"}/>
                                </PopoverTrigger>
                                <PopoverContent>
                                    <div className={"flex flex-col gap-2 p-4"}>
                                        <Link
                                            className={"text-xl px-4 py-2 flex text-inherit items-center gap-2"}><LucideDownload/> प्रथम
                                            संस्करण <span
                                                className={"pl-10 text-sm"}>Published on : 2076</span></Link>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </ButtonGroup>
                    </div>
                </div>

            </div>
        </>

    )
}