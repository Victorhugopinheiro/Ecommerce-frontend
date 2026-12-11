"use client";

import Image from "next/image";
import { MinusIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCartPrice, type CartLineView } from "@/components/cart/cart-display";

type CheckoutSummaryProps = {
    lines: CartLineView[];
    currency: string;
    subtotal: number;
    delivery: number | null;
    installment?: { count: number; installmentValue: number } | null;
    pendingLineKey?: string;
    onIncrease: (line: CartLineView) => void;
    onDecrease: (line: CartLineView) => void;
};

export function CheckoutSummary({
    lines,
    currency,
    subtotal,
    delivery,
    installment = null,
    pendingLineKey,
    onIncrease,
    onDecrease,
}: CheckoutSummaryProps) {
    const total = delivery == null ? subtotal : subtotal + delivery;
    const cashLabel = formatCartPrice(currency, total);

    return (
        <section aria-label="Resumo do pedido" className="w-full max-w-2xl">
            <div className="flex flex-col gap-4 px-4 py-4 lg:px-8 lg:py-6 xl:px-10">
                <ul className="flex flex-col gap-4">
                    {lines.map((line, index) => {
                        const variantLabel = [line.model, line.size].filter(Boolean).join(", ");
                        const pending = pendingLineKey === `${line.productId}:${line.size}:${line.model ?? ""}`;
                        const removesLine = line.quantity <= 1;

                        return (
                            <li
                                key={`${line.productId}:${line.size}:${line.model ?? ""}:${index}`}
                                className="flex items-center gap-3"
                            >
                                <div className="relative size-16 shrink-0 overflow-hidden rounded-md border border-neutral-200 bg-white">
                                    {line.image ? (
                                        <Image
                                            src={line.image}
                                            alt=""
                                            fill
                                            sizes="64px"
                                            className="object-cover"
                                        />
                                    ) : null}
                                </div>
                                <div className="min-w-0 flex-1 leading-snug">
                                    <p className="line-clamp-2 text-sm font-medium text-foreground">{line.name}</p>
                                    {variantLabel ? (
                                        <p className="truncate text-xs text-neutral-500">{variantLabel}</p>
                                    ) : null}
                                    <p className="text-sm text-foreground">
                                        {formatCartPrice(currency, line.price * line.quantity)}
                                    </p>
                                </div>
                                <div className="flex h-8 shrink-0 items-center rounded-md border border-neutral-300 bg-white">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-xs"
                                        className="size-8 rounded-md text-neutral-600"
                                        disabled={pending}
                                        aria-label={
                                            removesLine
                                                ? `Remover ${line.name}`
                                                : `Diminuir quantidade de ${line.name}`
                                        }
                                        onClick={() => onDecrease(line)}
                                    >
                                        {removesLine ? <Trash2Icon /> : <MinusIcon />}
                                    </Button>
                                    <span className="min-w-5 text-center text-sm text-foreground tabular-nums">
                                        {line.quantity}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-xs"
                                        className="size-8 rounded-md text-neutral-600"
                                        disabled={pending}
                                        aria-label={`Aumentar quantidade de ${line.name}`}
                                        onClick={() => onIncrease(line)}
                                    >
                                        <PlusIcon />
                                    </Button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
                <p className="text-sm text-blue-600">Tem cupom de desconto ou vale presente?</p>
            </div>
            <div className="flex flex-col gap-1.5 border-y border-neutral-200 px-4 py-3 text-sm lg:px-8 lg:py-4 xl:px-10">
                <div className="flex items-center justify-between gap-4">
                    <p>Subtotal</p>
                    <p>{formatCartPrice(currency, subtotal)}</p>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <p>Entrega</p>
                    <p>{delivery == null ? "A calcular" : formatCartPrice(currency, delivery)}</p>
                </div>
                <div className="flex items-start justify-between gap-4">
                    <p className="font-semibold">Total</p>
                    <div className="text-right leading-tight">
                        {installment ? (
                            <p className="font-semibold">{`${installment.count}x de ${formatCartPrice(currency, installment.installmentValue)}*`}</p>
                        ) : null}
                        <p className={installment ? "text-[11px] tracking-wide text-neutral-500 uppercase" : "font-semibold"}>
                            {installment ? `ou ${cashLabel} à vista` : cashLabel}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
