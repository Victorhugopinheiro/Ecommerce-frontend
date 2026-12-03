import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import api from "@/service/api";

type SetCartQuantityInput = {
    productId: string;
    quantity: number;
    size: string;
    name?: string;
    model?: string;
};

type SetCartQuantityResponse = {
    success: boolean;
};

export function useSetCartQuantityHook() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ productId, quantity, size, name, model }: SetCartQuantityInput) => {
            const response = await api.post<SetCartQuantityResponse>("/api/cart/add", {
                productId,
                quantity,
                size,
                name,
                model,
            });

            if (!response.data.success) {
                throw new Error("Erro ao atualizar a quantidade.");
            }

            return response.data.success;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] });
        },
        onError: () => {
            toast.error("Erro ao atualizar a quantidade.");
            queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] });
        },
    });
}
