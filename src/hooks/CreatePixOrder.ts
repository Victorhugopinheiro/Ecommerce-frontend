import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "react-toastify";
import { z } from "zod";
import api from "@/service/api";
import type { CheckoutDraft } from "@/app/(withNav)/checkout/checkout-schema";

const PIX_PAYMENT_KEY = "pix-payment";

export const pixPaymentSchema = z.object({
    success: z.literal(true),
    message: z.string().min(1),
    orderId: z.string().min(1),
    encodedImage: z.string().min(1),
    payload: z.string().min(1),
    expirationDate: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/),
});

const pixPaymentFailureSchema = z.object({
    success: z.literal(false),
    message: z.string().optional(),
});

export type PixPayment = z.infer<typeof pixPaymentSchema>;

export type PixPaymentRead =
    | { status: "pending" }
    | { status: "missing" }
    | { status: "ready"; payment: PixPayment };

const pendingRead: PixPaymentRead = { status: "pending" };
const missingRead: PixPaymentRead = { status: "missing" };

let cachedRaw: string | null | undefined;
let cachedRead: PixPaymentRead = missingRead;

function messageFromBody(data: unknown) {
    const failure = pixPaymentFailureSchema.safeParse(data);
    if (failure.success && failure.data.message) return failure.data.message;
    return "Não foi possível gerar o Pix.";
}

export function pixOrderErrorMessage(error: unknown) {
    if (axios.isAxiosError(error)) return messageFromBody(error.response?.data);
    if (error instanceof Error && error.message) return error.message;
    return "Não foi possível gerar o Pix.";
}

export function savePixPayment(payment: PixPayment) {
    const raw = JSON.stringify(payment);
    sessionStorage.setItem(PIX_PAYMENT_KEY, raw);
    cachedRaw = raw;
    cachedRead = { status: "ready", payment };
}

export function subscribePixPayment() {
    return () => {};
}

export function readPixPaymentSnapshot(): PixPaymentRead {
    const raw = sessionStorage.getItem(PIX_PAYMENT_KEY);
    if (raw === cachedRaw) return cachedRead;

    cachedRaw = raw;
    if (!raw) {
        cachedRead = missingRead;
        return cachedRead;
    }

    try {
        const parsed = pixPaymentSchema.safeParse(JSON.parse(raw));
        cachedRead = parsed.success ? { status: "ready", payment: parsed.data } : missingRead;
    } catch {
        cachedRead = missingRead;
    }

    return cachedRead;
}

export function readPixPaymentServerSnapshot(): PixPaymentRead {
    return pendingRead;
}

export function useCreatePixOrderHook() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (draft: CheckoutDraft) => {
            try {
                const response = await api.post("/api/orders/create-asaas", draft, {
                    timeout: 30000,
                });
                const parsed = pixPaymentSchema.safeParse(response.data);
                if (!parsed.success) {
                    throw new Error(messageFromBody(response.data));
                }

                savePixPayment(parsed.data);
                return parsed.data;
            } catch (error) {
                throw new Error(pixOrderErrorMessage(error));
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] });
        },
        onError: (error) => {
            toast.error(error.message || "Não foi possível gerar o Pix.");
        },
    });
}
