"use client"

import React, {useEffect} from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import {Button} from "@nextui-org/button";
import {ChevronLeftIcon, ChevronRight} from "lucide-react";
import {CarouselItem} from "./Carousel/CarouselItem";

export function Carousel() {
    const [emblaRef, emblaApi] = useEmblaCarousel({loop: true})

    useEffect(() => {
        if (emblaApi) {
            console.log(emblaApi.slideNodes()) // Access API
        }
    }, [emblaApi])

    function handleNext() {
        emblaApi?.scrollNext();
    }

    function handlePrevious() {
        emblaApi?.scrollPrev();
    }

    return (
        <div className={"relative"}>
            <div className="absolute w-full h-full z-[99] items-center justify-between flex p-5">
                <Button onClick={handlePrevious} variant={"solid"} color={"secondary"} isIconOnly={true}
                        radius={"full"} title={"Next"}
                        startContent={<ChevronLeftIcon color={"black"}/>}/>
                <Button onClick={handleNext} variant={"solid"} color={"secondary"} isIconOnly={true} radius={"full"}
                        title={"Next"}
                        startContent={<ChevronRight color={"black"}/>}/>
            </div>
            <div className="embla  w-full" ref={emblaRef}>
                <div className="embla__container ">
                    <CarouselItem imageUrl={"https://kaflesamaj.com/uploads/sliders/1655986453_6039.jpg"}
                                  title={"Test"}/>
                    <CarouselItem imageUrl={"https://kaflesamaj.com/uploads/sliders/1655986453_6039.jpg"}
                                  title={"Another Test"}/>
                </div>
            </div>
        </div>
    )
}
