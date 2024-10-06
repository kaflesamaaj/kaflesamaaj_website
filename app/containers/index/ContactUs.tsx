import {LucideMail, LucideMapPin, LucidePhone, MapPin} from "lucide-react";
import {Button} from "@nextui-org/button";

export const ContactUsSection = () => {
    return (
        <div className={"p-2 md:p-0"}>
            <div
                className={"w-full flex md:flex-row flex-col-reverse rounded-2xl border max-w-7xl mx-auto overflow-hidden"}>
                <div className={"flex flex-col md:w-1/2 p-3 md:p-10"}>
                    <h1 className={"text-2xl md:text-4xl font-bold"}>Contact Us</h1>
                    <div className={"flex flex-col gap-3 py-8"}>
                        <div className={"flex gap-3 items-center"}>
                            <LucideMail size={20}/>
                            <div>info@kaflesamaaj.com</div>
                        </div>
                        <div className={"flex gap-3 items-center"}>
                            <LucidePhone size={20}/>
                            <div>01-420xxxxxx</div>
                        </div>
                        <div className={"flex gap-3 items-center"}>
                            <LucideMapPin size={20}/>
                            <div>Kapan, Kathmandu</div>
                        </div>
                        <div className={"flex"}>
                            <Button size={"lg"} variant={"solid"} color={"primary"}
                                    endContent={<MapPin size={20} className={"!font-bold"}/>}>
                                Show in Maps
                            </Button>
                        </div>
                    </div>
                </div>
                <div className={"md:w-1/2 w-full"}>
                    <img src="/assets/graphics/graphic_location.webp" alt="" className={"w-full object-cover"}/>
                </div>
            </div>
        </div>
    )
}