import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import api from "@/service/api";

type RemoveProductCartInput = {
    productId: string;
    quantity: number;
    size: string;
    name?: string;
    model?: string;
    lineQuantity: number;
};

type RemoveProductCartResponse = {
    success: boolean;
};

export function useRemoveProductCartHook() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ productId, quantity, size, name, model }: RemoveProductCartInput) => {
            const response = await api.delete<RemoveProductCartResponse>("/api/cart/remove", {
                data: { productId, quantity, size, name, model },
            });

            if (!response.data.success) {
                throw new Error("Erro ao remover produto do carrinho.");
            }

            return response.data.success;
        },
        onSuccess: (_data, variables) => {
            if (variables.lineQuantity <= variables.quantity) {
                toast.success("Produto removido do carrinho!");
            }
            queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] });
        },
        onError: () => {
            toast.error("Erro ao remover produto do carrinho.");
            queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] });
        },
    });
}
