import {Locale} from "../../../i18n-config";
import {getDictionary} from "../../../get-dictionary";
import {Metadata} from "next";
import {Carousel} from "../../components/Carousel";
import {Bell, GitBranch, LucideGitMerge} from "lucide-react";
import {Button} from "@nextui-org/button";
import {DocumentPdfIcon} from "@sanity/icons";


export const metadata: Metadata = {
    title: '...',
    description: '...',
}
export default async function TestIndexPage({
                                                params: {lang},
                                            }: {
    params: { lang: Locale };
}) {
    const dictionary = await getDictionary(lang);

    return (
        <>
            <div className={"p-3"}>
                <div className="max-w-7xl p-2 bg-yellow-50 mx-auto rounded-full text-black">
                    {/*@ts-ignore*/}
                    {/*<marquee></marquee>*/}
                </div>
                {/*<div>*/}
                {/*    {dictionary.test.header}*/}
                {/*</div>*/}

                {/*    Landing Content     */}
                <div className={"min-h-[60vh] max-w-7xl w-full flex flex-col md:flex-row gap-3 mx-auto"}>
                    <div className="flex-1 flex md:pt-20">
                        <div className="flex flex-col gap-3 pt-6 md:p-8">
                            <h1 className={"text-4xl font-bold"}>
                                काफ्ले वंशावलीको डिजिटल संस्करण
                            </h1>
                            {/*<img src="/assets/banshabali/tree.webp" alt="" className={"w-full object-cover block md:hidden "}/>*/}
                            <p>
                                बन्सावलीमा सामेल हुनुहोस् र आफ्नो जरा र पुर्खा खोज्नुहोस्। तपाइँ तपाइँको आफ्नै इतिहास र
                                तपाइँका पुर्खाहरू र तपाइँलाई बचाउन सक्नुहुन्छ ताकि तपाइँका नातिनातिनाहरूले तपाइँलाई
                                चिन्न सकून्।
                            </p>
                            <div className="flex gap-2 flex-col md:flex-row">
                                <Button variant={"bordered"} radius={"full"}
                                        startContent={<DocumentPdfIcon fontSize={24}/>}
                                        className={"inline-flex font-bold gap-2"} size={"lg"}>Download PDF</Button>
                                <Button startContent={<GitBranch/>} variant={"solid"} color={"primary"} radius={"full"}
                                        className={"inline-flex font-bold"} size={"lg"}>Login to Banshabali</Button>
                            </div>
                        </div>
                    </div>
                    <div className="flex-2 md:w-2/3 flex justify-center">
                        <div className={""}>
                            <img src="/assets/banshabali/tree.webp" alt="Kafle Banshabali Tree Preview"
                                 width={753} height={514} className={"w-full h-full object-contain"}/>
                        </div>
                    </div>
                </div>
                <br/><br/>
                <div className="max-w-7xl mx-auto">
                    <div
                        className="flex md:flex-row flex-col-reverse justify-between gap-3 bg-yellow-100 p-4 md:p-10 rounded-2xl">
                        <div className={""}>
                            <h1 className={"text-4xl font-bold"}>वंशावलीमा जाेडिन चहानुहुन्छ ?</h1>
                        </div>
                        <div>
                            <LucideGitMerge className={"hidden md:flex"} size={300}/>
                            <LucideGitMerge className={"flex md:hidden"} size={100}/>
                        </div>
                    </div>
                </div>


                {/*    Kafle Banshabali     */}
                <div className={"h-[60vh] max-w-7xl flex flex-col md:flex-row-reverse gap-3 mx-auto"}>
                    <div className="flex-1 flex md:pt-20">
                        <div className="flex flex-col gap-3 p-6 md:p-8">
                            <h1 className={"text-4xl font-bold"}>
                                काफ्ले थर: वैदिक परम्परा र गोसेवामा समर्पित इतिहास
                            </h1>
                            <p>
                                वैदिक आर्य संस्कृतिका शाण्डिल्य गोत्रीय ब्राह्मणहरूद्वारा नेपालमा आर्जित काफ्ले थरका
                                पुर्खाहरू
                                वेदविद्याका ज्ञाता, यज्ञनिष्ठ र कर्मनिष्ठ थिए। गोसेवा र गोरक्षालाई पुनीत कर्म
                                मान्दै,
                                अग्निहोत्र
                                लगायतका धार्मिक परम्पराहरूलाई निरन्तरता दिएका काफ्लेहरू पर्वतीय गोचारक र कृषिकर्ममा
                                अग्रसर
                                भई
                                समाजमा विशेष स्थान ओगटेका छन्।
                            </p>
                            <div className="flex">
                                <Button variant={"solid"} color={"primary"} radius={"full"}
                                        className={"inline-flex font-bold"} size={"lg"}>Login</Button>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                        <div className={"shadow-2xl md:scale-125 rounded-2xl overflow-hidden"}>
                            <img src="/assets/banshabali/kafle_cover.webp" alt="Kafle Banshabali Cover"
                                 className={"h-96 w-72  object-cover"}/>
                        </div>
                    </div>

                </div>

                {/* Notice and Images */}
                <div className={"flex md:flex-row flex-col gap-2"}>
                    <div className="w-full rounded-2xl overflow-hidden">
                        <Carousel/>
                    </div>
                    <div
                        className={"flex flex-col gap-3 overflow-y-auto bg-white shadow-md md:h-[60vh] md:max-w-[500px] w-full rounded-2xl"}>
                        <h1 className={"text-xl font-bold sticky top-0 bg-gray-50 p-3 w-full overflow-y-auto flex-shrink-0 flex items-center gap-2"}>
                            <Bell/> Notice</h1>
                        <div className="flex flex-col gap-4 p-3">
                            <div className={"flex gap-3"}>
                                <div className={"w-10 h-10 rounded-full bg-green-300"}>
                                </div>
                                <div>
                                    <h1 className={"font-bold"}>Notice Title</h1>
                                    <p className={"text-sm"}>
                                        Description
                                    </p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
}
