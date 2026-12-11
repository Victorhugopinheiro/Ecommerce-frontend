"use client";

import { Button } from "@/components/ui/button";
import { SheetDescription } from "@/components/ui/sheet";
import { formatCartPrice } from "@/components/cart/cart-display";

type CartSummaryProps = {
    currency: string;
    total: number;
    canCheckout: boolean;
    onCheckout: () => void;
};

export function CartSummary({ currency, total, canCheckout, onCheckout }: CartSummaryProps) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <p className="text-foreground">Total estimado</p>
                    <SheetDescription>O frete é calculado no checkout.</SheetDescription>
                </div>
                <p className="font-medium text-foreground">{formatCartPrice(currency, total)}</p>
            </div>
            <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={!canCheckout}
                onClick={onCheckout}
            >
                FINALIZAR COMPRA
            </Button>
        </div>
    );
}
