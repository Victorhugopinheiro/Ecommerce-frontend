import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { z } from "zod";
import api from "@/service/api";
import type { CheckoutItem } from "@/app/(withNav)/checkout/checkout-schema";

export const cardInstallmentSchema = z.object({
    count: z.number().int().positive(),
    total: z.number().nonnegative(),
    installmentValue: z.number().nonnegative(),
    lastInstallmentValue: z.number().nonnegative(),
});

export const cardInstallmentsResponseSchema = z.object({
    success: z.literal(true),
    total: z.number().nonnegative(),
    installments: z.array(cardInstallmentSchema).min(1),
});

const cardInstallmentsFailureSchema = z.object({
    success: z.literal(false),
    message: z.string().optional(),
});

export type CardInstallment = z.infer<typeof cardInstallmentSchema>;
export type CardInstallmentsData = z.infer<typeof cardInstallmentsResponseSchema>;

function installmentItemsKey(items: CheckoutItem[]) {
    return items
        .map((item) => [item.productId, item.model ?? "", item.quantity].join(":"))
        .join("|");
}

export function cardInstallmentsErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
            return data.message;
        }
    }

    if (error instanceof Error && error.message) return error.message;
    return "Não foi possível calcular as parcelas.";
}

export function selectedCardInstallment(options: CardInstallment[], selectedCount: number | null) {
    const current = selectedCount == null ? undefined : options.find((option) => option.count === selectedCount);
    if (current) return current;

    return options.reduce<CardInstallment | undefined>((highest, option) => {
        if (!highest || option.count > highest.count) return option;
        return highest;
    }, undefined);
}

export function useCardInstallmentsHook(items: CheckoutItem[], shippingServiceId: string, zipDigits: string) {
    const enabled = items.length > 0 && shippingServiceId.length > 0 && zipDigits.length === 8;

    return useQuery({
        queryKey: ["card-installments", zipDigits, shippingServiceId, installmentItemsKey(items)],
        enabled,
        retry: false,
        queryFn: async () => {
            const response = await api.post("/api/orders/card-installments", {
                items: items.map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                    ...(item.model ? { model: item.model } : {}),
                })),
                shippingServiceId,
                shippingAddress: {
                    zipCode: zipDigits,
                },
            });

            const parsed = cardInstallmentsResponseSchema.safeParse(response.data);
            if (!parsed.success) {
                const failure = cardInstallmentsFailureSchema.safeParse(response.data);
                throw new Error(
                    failure.success && failure.data.message
                        ? failure.data.message
                        : "Não foi possível calcular as parcelas.",
                );
            }

            return {
                ...parsed.data,
                installments: [...parsed.data.installments].sort((left, right) => left.count - right.count),
            };
        },
    });
}
