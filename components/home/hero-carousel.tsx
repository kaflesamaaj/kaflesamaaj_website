"use client";

import Image from "next/image";
import {useTranslations} from "next-intl";
import {Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious} from "@/components/ui/carousel";

export interface HeroSlide {
    id: string;
    imageUrl: string;
    alt: string;
    title: string;
    description?: string;
}

export function HeroCarousel({slides}: {slides: HeroSlide[]}) {
    const t = useTranslations("home");

    return (
        <Carousel opts={{loop: true}} className="w-full" aria-roledescription="carousel">
            <CarouselContent className="ml-0">
                {slides.map((slide, i) => (
                    <CarouselItem key={slide.id} className="pl-0">
                        <div className="relative h-[60vh] min-h-80 w-full overflow-hidden md:rounded-2xl">
                            <Image src={slide.imageUrl} alt={slide.alt} fill sizes="100vw" priority={i === 0} className="object-cover"/>
                            <div className="absolute inset-0 flex flex-col justify-end gap-2 bg-gradient-to-b from-transparent via-transparent to-black/80 p-6 text-white md:p-10">
                                <h2 className="max-w-3xl text-2xl font-bold md:text-3xl">{slide.title}</h2>
                                {slide.description && <p className="line-clamp-3 max-w-3xl text-sm text-white/85 md:text-base">{slide.description}</p>}
                            </div>
                        </div>
                    </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselPrevious aria-label={t("previous_slide")} className="left-4 size-10 border-0 bg-background/80 backdrop-blur"/>
            <CarouselNext aria-label={t("next_slide")} className="right-4 size-10 border-0 bg-background/80 backdrop-blur"/>
        </Carousel>
    );
}
