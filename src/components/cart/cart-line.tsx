"use client";

import Image from "next/image";
import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    compareAtPrice,
    formatCartPrice,
    type CartLineView,
} from "@/components/cart/cart-display";

type CartLineProps = {
    line: CartLineView;
    currency: string;
    isPending: boolean;
    onIncrease: (line: CartLineView) => void;
    onDecrease: (line: CartLineView) => void;
};

export function CartLine({ line, currency, isPending, onIncrease, onDecrease }: CartLineProps) {
    const variantLabel = [line.model, line.size].filter(Boolean).join(", ");
    const originalPrice = compareAtPrice(line.price);

    return (
        <div className="flex items-start gap-3">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted">
                {line.image ? (
                    <Image
                        src={line.image}
                        alt={line.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                    />
                ) : null}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <p className="truncate font-medium text-foreground">{line.name}</p>
                {variantLabel ? (
                    <p className="truncate text-muted-foreground uppercase">{variantLabel}</p>
                ) : null}
                <div className="flex flex-wrap items-baseline gap-2">
                    <p className="font-medium text-foreground">{formatCartPrice(currency, line.price)}</p>
                    <p className="text-muted-foreground line-through">
                        {formatCartPrice(currency, originalPrice)}
                    </p>
                </div>
                <div className="flex w-fit items-center gap-1 rounded-full border border-border">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="rounded-full"
                        disabled={isPending}
                        aria-label={`Diminuir quantidade de ${line.name}`}
                        onClick={() => onDecrease(line)}
                    >
                        <MinusIcon />
                    </Button>
                    <span className="min-w-6 text-center text-foreground">{line.quantity}</span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="rounded-full"
                        disabled={isPending}
                        aria-label={`Aumentar quantidade de ${line.name}`}
                        onClick={() => onIncrease(line)}
                    >
                        <PlusIcon />
                    </Button>
                </div>
            </div>

            <p className="shrink-0 font-medium text-foreground">
                {formatCartPrice(currency, line.price * line.quantity)}
            </p>
        </div>
    );
}
