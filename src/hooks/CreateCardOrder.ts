import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "react-toastify";
import { z } from "zod";
import api from "@/service/api";
import type { CardCheckoutDraft } from "@/app/(withNav)/checkout/checkout-schema";

const CARD_CONFIRMATION_KEY = "card-confirmation";

export const cardConfirmationItemSchema = z.object({
    name: z.string().min(1),
    quantity: z.number().int().positive(),
    price: z.number().nonnegative(),
    image: z.string().min(1).optional(),
});

export const cardConfirmationAddressSchema = z.object({
    street: z.string().min(1),
    number: z.string().min(1),
    complement: z.string().min(1).optional(),
    neighborhood: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    zipCode: z.string().min(1),
});

export const cardConfirmationSchema = z.object({
    success: z.literal(true),
    message: z.string().min(1),
    orderId: z.string().min(1),
    email: z.string().trim().email("Informe um e-mail válido."),
    items: z.array(cardConfirmationItemSchema).min(1),
    address: cardConfirmationAddressSchema,
    deadlineDays: z.number().int().nonnegative(),
    currency: z.string().min(1),
    total: z.number().nonnegative(),
});

export const cardOrderResponseSchema = cardConfirmationSchema.pick({
    success: true,
    message: true,
    orderId: true,
});

const cardOrderFailureSchema = z.object({
    success: z.literal(false),
    message: z.string().optional(),
});

export const cardConfirmationDisplaySchema = cardConfirmationSchema.omit({
    success: true,
    message: true,
    orderId: true,
});

export type CardConfirmation = z.infer<typeof cardConfirmationSchema>;
export type CardOrderResponse = z.infer<typeof cardOrderResponseSchema>;
export type CardConfirmationDisplay = z.infer<typeof cardConfirmationDisplaySchema>;

export type CardOrderInput = {
    draft: CardCheckoutDraft;
    display: CardConfirmationDisplay;
};

export type CardConfirmationRead =
    | { status: "pending" }
    | { status: "missing" }
    | { status: "ready"; confirmation: CardConfirmation };

const pendingRead: CardConfirmationRead = { status: "pending" };
const missingRead: CardConfirmationRead = { status: "missing" };

let cachedRaw: string | null | undefined;
let cachedRead: CardConfirmationRead = missingRead;

function messageFromBody(data: unknown) {
    const failure = cardOrderFailureSchema.safeParse(data);
    if (failure.success && failure.data.message) return failure.data.message;
    return "Não foi possível concluir o pagamento.";
}

export function cardOrderErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) return messageFromBody(error.response?.data);
    if (error instanceof Error && error.message) return error.message;
    return "Não foi possível concluir o pagamento.";
}

export function saveCardConfirmation(confirmation: CardConfirmation) {
    const raw = JSON.stringify(confirmation);
    sessionStorage.setItem(CARD_CONFIRMATION_KEY, raw);
    cachedRaw = raw;
    cachedRead = { status: "ready", confirmation };
}

export function subscribeCardConfirmation() {
    return () => {};
}

export function readCardConfirmationSnapshot(): CardConfirmationRead {
    const raw = sessionStorage.getItem(CARD_CONFIRMATION_KEY);
    if (raw === cachedRaw) return cachedRead;

    cachedRaw = raw;
    if (!raw) {
        cachedRead = missingRead;
        return cachedRead;
    }

    try {
        const parsed = cardConfirmationSchema.safeParse(JSON.parse(raw));
        cachedRead = parsed.success ? { status: "ready", confirmation: parsed.data } : missingRead;
    } catch {
        cachedRead = missingRead;
    }

    return cachedRead;
}

export function readCardConfirmationServerSnapshot(): CardConfirmationRead {
    return pendingRead;
}

export function useCreateCardOrderHook() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ draft, display }: CardOrderInput) => {
            try {
                const response = await api.post("/api/orders/create-asaas", draft, {
                    timeout: 30000,
                });
                const accepted = cardOrderResponseSchema.safeParse(response.data);
                if (!accepted.success) {
                    throw new Error(messageFromBody(response.data));
                }

                const confirmation = cardConfirmationSchema.safeParse({
                    ...accepted.data,
                    ...display,
                });
                if (!confirmation.success) {
                    throw new Error("Cobrança aceita, mas não foi possível abrir a confirmação.");
                }

                saveCardConfirmation(confirmation.data);
                return confirmation.data;
            } catch (error) {
                throw new Error(cardOrderErrorMessage(error));
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] });
        },
        onError: (error) => {
            toast.error(error.message || "Não foi possível concluir o pagamento.");
        },
    });
}
