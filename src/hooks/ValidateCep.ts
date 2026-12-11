import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import api from "@/service/api";
import type { CheckoutItem } from "@/app/(withNav)/checkout/checkout-schema";

export type ShippingOption = {
    serviceId: string;
    carrier: string;
    serviceName: string;
    price: number;
    deadline: number;
};

export type ValidateCepData = {
    city: string;
    state: string;
    street: string;
    neighborhood: string;
    zipCode: string;
    shipping: ShippingOption[];
};

type ValidateCepResponse = {
    success: boolean;
    message?: string;
    data?: {
        city?: string;
        state?: string;
        street?: string;
        neighborhood?: string;
        zipCode?: string;
        shipping?: ShippingOption[];
    };
};

function cepItemsKey(items: CheckoutItem[]) {
    return items
        .map((item) =>
            [item.productId, item.size ?? "", item.model ?? "", item.quantity, item.name ?? ""].join(":"),
        )
        .join("|");
}

export function cepErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
            return data.message;
        }
    }

    if (error instanceof Error && error.message) return error.message;
    return "Não foi possível validar o CEP.";
}

export function useValidateCepHook(cepDigits: string, items: CheckoutItem[]) {
    const enabled = cepDigits.length === 8 && items.length > 0;

    return useQuery({
        queryKey: ["validate-cep", cepDigits, cepItemsKey(items)],
        enabled,
        retry: false,
        queryFn: async () => {
            const response = await api.post<ValidateCepResponse>("/api/shipping/validateCep", {
                cep: cepDigits,
                items: items.map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                    size: item.size,
                    model: item.model,
                    name: item.name,
                })),
            });

            if (!response.data.success || !response.data.data?.city || !response.data.data.state) {
                throw new Error(response.data.message || "Não foi possível validar o CEP.");
            }

            return {
                city: response.data.data.city,
                state: response.data.data.state,
                street: response.data.data.street ?? "",
                neighborhood: response.data.data.neighborhood ?? "",
                zipCode: response.data.data.zipCode || cepDigits,
                shipping: Array.isArray(response.data.data.shipping) ? response.data.data.shipping : [],
            } satisfies ValidateCepData;
        },
    });
}
