"use client"

import { useEffect, useRef, useState } from "react"
import Autoplay from "embla-carousel-autoplay"
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    type CarouselApi,
} from "@/components/ui/carousel"
import bannerMain from "../../../public/newBannerImage.jpg";
import chooseYourSideBanner from "../../../public/bannerChooseYourSideDesktop.jpg";
import chooseYourSideMobileBanner from "../../../public/bannerChooseYourSideMobile.jpg";
import mainMobileBanner from "../../../public/mainMobileBanner.jpg";
import Image from "next/image";
import Link from "next/link";

// Add more full-size banner images here to get more slides
const slides = [
    { src: bannerMain.src, mobileSrc: mainMobileBanner.src, alt: "Recem chegados" },
    
    
]

function HeroBanner() {
    const [api, setApi] = useState<CarouselApi>()
    const [current, setCurrent] = useState(0)
    const autoplay = useRef(
        Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })
    )

    useEffect(() => {
        if (!api) return
        const onSelect = () => setCurrent(api.selectedScrollSnap())
        onSelect()
        api.on("select", onSelect)
        return () => {
            api.off("select", onSelect)
        }
    }, [api])

    return (
        <Carousel
            setApi={setApi}
            opts={{ loop: slides.length > 1 }}
            plugins={slides.length > 1 ? [autoplay.current] : []}
            className="relative"
        >
            <CarouselContent className="ml-0">
                {slides.map((slide, index) => (
                    <CarouselItem key={index} className="pl-0">
                        <div className="relative hidden aspect-1920/640 w-full md:block">
                                <Link href={index === 0 ? "/collection" : `${`/collection/${"marvel-dc"}`}`}>
                                    <Image
                                        width={1920}
                                        height={640}
                                        className="absolute inset-0 h-full w-full select-none object-cover object-center"
                                        src={slide.src}
                                        alt={slide.alt}
                                        draggable={false}
                                    />
                                </Link>
                        </div>

                        <Image
                            width={1180}
                            height={1350}
                            className="block h-auto w-full select-none md:hidden"
                            src={slide.mobileSrc}
                            alt={slide.alt}
                            draggable={false}
                        />
                    </CarouselItem>
                ))}
            </CarouselContent>

            {slides.length > 1 && (
                <>
                    <CarouselPrevious className="left-4 hidden hover:border-header hover:text-header sm:inline-flex" />
                    <CarouselNext className="right-4 hidden hover:border-header hover:text-header sm:inline-flex" />

                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                        {slides.map((_, index) => (
                            <button
                                key={index}
                                type="button"
                                aria-label={`Ir para o slide ${index + 1}`}
                                onClick={() => api?.scrollTo(index)}
                                className={`h-1.5 rounded-full transition-all ${index === current ? "w-6 bg-gold" : "w-3 bg-white/50"}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </Carousel>
    )
}

export default HeroBanner