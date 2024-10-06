import {LucideGitMerge} from "lucide-react";

export const WantToJoinDigitalBanshabali = () => {
    return (
        <div>
            <div className="max-w-7xl mx-auto py-20">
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
        </div>
    )
}
