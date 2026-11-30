"use client";

import { useContext, useEffect, useState } from "react";
import Tittle from "../../../../components/Tittle";
import { ShopContext } from "../../../../context/ShopContext";
import ImgModel from "../../../../components/imgModel";
import { Product as ProductProps } from "../../../../types/mongoose.gen";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    useCarousel,
} from "@/components/ui/carousel";

const RELATED_PRODUCTS_LIMIT = 12;

interface RelatedProductsProps {
    category?: string;
    productId?: string;
}

function RelatedCarouselArrows() {
    const { canScrollPrev, canScrollNext } = useCarousel();

    return (
        <>
            {canScrollPrev && (
                <CarouselPrevious className="left-2 hidden size-10 border-black/10 bg-white shadow-md lg:inline-flex" />
            )}
            {canScrollNext && (
                <CarouselNext className="right-2 hidden size-10 border-black/10 bg-white shadow-md lg:inline-flex" />
            )}
        </>
    );
}

export default function RelatedProducts({ category, productId }: RelatedProductsProps) {
    const { fetchedProducts } = useContext(ShopContext)!;
    const [relatedProducts, setRelatedProducts] = useState<ProductProps[]>([]);

    useEffect(() => {
        if (!category || !fetchedProducts) {
            setRelatedProducts([]);
            return;
        }

        const nextProducts = fetchedProducts
            .filter((product) => product.category === category && product._id !== productId)
            .slice(0, RELATED_PRODUCTS_LIMIT);

        setRelatedProducts(nextProducts);
    }, [fetchedProducts, category, productId]);

    return (
        <div>
            <Tittle title1="Talvez você " title2="goste" />

            {relatedProducts.length > 0 ? (
                <Carousel
                    opts={{
                        align: "start",
                        containScroll: "trimSnaps",
                    }}
                    className="w-full"
                >
                    <CarouselContent>
                        {relatedProducts.map((product) => (
                            <CarouselItem
                                key={product._id.toString()}
                                className="basis-2/3 md:basis-[40%] lg:basis-1/4"
                            >
                                <div className="min-w-0 [&_a]:w-full [&_img]:h-auto [&_img]:w-full">
                                    <ImgModel
                                        price={String(product.price ?? product.models?.[0]?.price)}
                                        title={product.name}
                                        url={product.image?.[0] || product.models?.[0]?.image || ""}
                                        currency="R$"
                                        id={product._id.toString()}
                                    />
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <RelatedCarouselArrows />
                </Carousel>
            ) : (
                <p className="text-center text-gray-500">Nenhum produto relacionado encontrado</p>
            )}
        </div>
    );
}
