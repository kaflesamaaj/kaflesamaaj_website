import {FC} from "react";
import {Link} from "@nextui-org/link";

export interface MemberItem {

}

export const MemberItem: FC<MemberItem> = () => {
    return (
        <Link
            className={"flex flex-shrink-0 md:min-w-[400px] flex-col gap-4 text-inherit items-center w-full md:w-auto justify-center p-8 bg-gray-50 rounded-2xl relative group hover:bg-white hover:shadow-2xl transition-all"}>
            {/*<div className={"flex flex-col rounded-full shadow-2xl"}>*/}
            <div className="absolute top-2 right-2 inline-flex px-3 opacity-50 rounded-full bg-gray-300 transition-all group-hover:bg-primary group-hover:opacity-100 group-hover:text-white overflow-hidden">
                152
            </div>
            <img src="/assets/graphics/graphics.webp" alt=""
                 className={"h-40 w-40 rounded-full object-cover group-hover:scale-110 md:group-hover:shadow-xl transition-all"}/>
            {/*</div>*/}
            <div className="flex flex-col items-center justify-center">
                <h1 className={"text-2xl text-center transition-all group-hover:font-bold group-hover:text-primary"}>Kobid
                    Upadhyay</h1>
                <p className={"text-center"}>Chairman</p>
            </div>
        </Link>
    )
}