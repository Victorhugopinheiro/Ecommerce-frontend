import { useQuery } from "@tanstack/react-query";
import api from "@/service/api";
import type { Product } from "@/types/mongoose.gen";

export const PRODUCT_SORTS = [
  "price-asc",
  "price-desc",
  "best-selling",
  "newest",
] as const;

export type ProductSort = (typeof PRODUCT_SORTS)[number];

type ProductsListResponse = {
  success: boolean;
  products: Product[];
};

interface UseFilterProductsHookProps {
  category?: string | null;
  sort: ProductSort;
}

function filterValue(value?: string | null) {
  if (!value || value === "null") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function isProductSort(value: string | null): value is ProductSort {
  return PRODUCT_SORTS.some((sort) => sort === value);
}

export function useFilterProductsHook({
  category,
  sort,
}: UseFilterProductsHookProps) {
  const categoryFilter = filterValue(category);

  return useQuery({
    queryKey: ["filter-products", categoryFilter ?? null, sort],
    queryFn: async () => {
      const response = await api.get<ProductsListResponse>("/api/products/list", {
        params: {
          category: categoryFilter,
          sort,
        },
      });

      return response.data.products;
    },
    retry: false,
  });
}
