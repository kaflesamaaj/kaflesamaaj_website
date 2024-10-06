import {BrandLogo} from "../components/BrandLogo";
import React from "react";
import {Link} from "@nextui-org/link";
import {Facebook} from "lucide-react";

export default function Footer() {
    return (
        <div className={"p-4 bg-gray-200"}>
            <div className={"flex items-center justify-between"}>
                <div className="flex flex-shrink-0 items-center">
                    <a href="/" title={"Kafle Samaaj"} className="flex items-center gap-4 ">
                        <BrandLogo dark={true} size={32} containerSize={32} showLabel={true}
                                   showBeta={false}/>
                    </a>
                </div>
                <div>
                    <Link
                        href={"https://www.facebook.com/profile.php?id=100076723239393"}
                        target={"_blank"}
                        title={"Facebook Page of Kafle Samaaj"}
                        className={"flex"}
                    >
                        <Facebook/>
                    </Link>
                </div>
            </div>
        </div>
    )
}