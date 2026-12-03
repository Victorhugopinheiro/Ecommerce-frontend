import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/service/api";
import type { CartItem } from "@/context/ShopContext";
import { toast } from "react-toastify";


type AddProductCartResponse = {
    success: boolean;
    cart: CartItem[];
};


export function useAddProductCartHook() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ productId, quantity, size, name, model }: { productId: string, quantity: number, size: string, name?: string, model?: string }) => {
            const response = await api.post<AddProductCartResponse>('/api/cart/add', { productId, quantity, size, name, model });
            if (!response.data.success) {
                throw new Error("Erro ao adicionar produto ao carrinho.");
            }
           
            return response.data.success;
        },
        onSuccess: (data) => {
            toast.success("Produto adicionado ao carrinho!");
            queryClient.invalidateQueries({ queryKey: ['getting-product-cart'] });
        },
        onError: (error) => {
            toast.error("Erro ao adicionar produto ao carrinho.");
            queryClient.invalidateQueries({ queryKey: ['getting-product-cart'] });
        }
    })
}