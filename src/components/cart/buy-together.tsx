"use client";

import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    useCarousel,
} from "@/components/ui/carousel";
import type { Product } from "@/types/mongoose.gen";
import {
    compareAtPrice,
    discountPercent,
    formatCartPrice,
    suggestionImage,
    suggestionPrice,
} from "@/components/cart/cart-display";

type BuyTogetherProps = {
    products: Product[];
    currency: string;
    pendingProductId?: string;
    onAdd: (product: Product) => void;
};

function BuyTogetherArrows() {
    const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel();

    return (
        <div className="flex gap-2">
            <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={scrollPrev}
                disabled={!canScrollPrev}
                aria-label="Produtos anteriores"
            >
                <ChevronLeftIcon />
            </Button>
            <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={scrollNext}
                disabled={!canScrollNext}
                aria-label="Próximos produtos"
            >
                <ChevronRightIcon />
            </Button>
        </div>
    );
}

export function BuyTogether({ products, currency, pendingProductId, onAdd }: BuyTogetherProps) {
    if (products.length === 0) {
        return null;
    }

    return (
        <Carousel
            opts={{
                align: "start",
                containScroll: "trimSnaps",
            }}
            className="flex w-full flex-col gap-3"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className="h-1 w-6 rounded-full bg-destructive" />
                    <p className="text-sm font-medium text-foreground">LEVE JUNTO</p>
                </div>
                <BuyTogetherArrows />
            </div>

            <CarouselContent>
                {products.map((product) => {
                    const productId = String(product._id);
                    const price = suggestionPrice(product);
                    const image = suggestionImage(product);
                    const discount = discountPercent(price);
                    const isPending = pendingProductId === productId;

                    return (
                        <CarouselItem key={productId} className="basis-1/2">
                            <div className="flex flex-col gap-2">
                                <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                                    {image ? (
                                        <Image
                                            src={image}
                                            alt={product.name}
                                            fill
                                            sizes="180px"
                                            className="object-cover"
                                        />
                                    ) : null}
                                    {discount > 0 ? (
                                        <Badge className="absolute top-2 left-2 z-10">-{discount}%</Badge>
                                    ) : null}
                                    <Button
                                        type="button"
                                        size="icon-sm"
                                        className="absolute right-2 bottom-2 z-10 rounded-full"
                                        disabled={isPending}
                                        aria-label={`Adicionar ${product.name}`}
                                        onClick={() => onAdd(product)}
                                    >
                                        <PlusIcon />
                                    </Button>
                                </div>
                                <p className="truncate text-foreground">{product.name}</p>
                                <div className="flex flex-wrap items-baseline gap-2">
                                    <p className="font-medium text-foreground">
                                        {formatCartPrice(currency, price)}
                                    </p>
                                    <p className="text-muted-foreground line-through">
                                        {formatCartPrice(currency, compareAtPrice(price))}
                                    </p>
                                </div>
                            </div>
                        </CarouselItem>
                    );
                })}
            </CarouselContent>
        </Carousel>
    );
}
