import React, {FC} from "react";

export interface CarouselItemProps {
    imageUrl: string;
    title: string;
    description?: string;
}

export const CarouselItem: FC<CarouselItemProps> = ({
                                                        imageUrl,
                                                        title,
                                                        description,
                                                    }) => {
    return (
        <div className="embla__slide">
            <div className="w-full h-[60vh] relative">
                <img src={imageUrl} alt="Image 1"
                     className={"w-full h-full  object-cover z-[100] absolute"}/>
                <div
                    className="absolute z-[99999999] w-full h-full bg-gradient-to-b via-transparent from-transparent to-primary">
                    <div
                        className={" w-full h-full flex flex-col justify-end p-5 text-white  "}>
                        <h1 className={"text-xl font-bold"}>
                            {title}
                        </h1>
                        {description &&
                            <p className={"text-sm"}>
                                {description}
                            </p>
                        }
                    </div>
                </div>

            </div>
        </div>
    )
}