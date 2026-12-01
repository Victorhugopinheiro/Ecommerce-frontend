import { useQuery } from "@tanstack/react-query";
import api from "@/service/api";
import type { Product } from "@/types/mongoose.gen";

type ProductsListResponse = {
    success: boolean;
    products: Product[];
};


interface useGettingProductsHookProps {
    category?: string | null;
}


export function useGettingProductsHook({category}: useGettingProductsHookProps) {
    return useQuery({
        queryKey: ["getting-products", category ?? null],
        queryFn: async () => {
            const response = await api.get<ProductsListResponse>("/api/products/list", { params: { category } });

            if(!category || category === "null" || typeof category !== "string") {
               console.log("sem category");
            }

            console.log("response.data.products", response.data.products);

            

            return response.data.products;
        },

       retry: false,

      
       
    });
}
