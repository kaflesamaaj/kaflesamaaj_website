import {Button} from "@nextui-org/button";
import {ExternalLink, GitBranch} from "lucide-react";
import {Link} from "@nextui-org/link";

export const DigitalBanshabaliIntro = () => {
    return (
        <div className={"md:min-h-[60vh] max-w-7xl w-full flex flex-col-reverse md:flex-row gap-3 mx-auto p-4 md:pt-20"}>
            <div className="md:flex-1 flex md:pt-20 md:w-1/3 ">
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
                        <Button as={Link} href={"https://kafle.banshabali.com"} endContent={<ExternalLink/>} variant={"solid"} color={"primary"} radius={"full"}
                                className={"inline-flex font-bold"} size={"lg"}>Open Digital Banshabali</Button>
                    </div>
                </div>
            </div>
            <div className="md:flex-2 md:w-2/3 flex justify-center">
                <div className={""}>
                    <img src="/assets/banshabali/tree.webp" alt="Kafle Banshabali Tree Preview"
                         width={753} height={514} className={"w-full h-full object-contain"}/>
                </div>
            </div>
        </div>
    )
}