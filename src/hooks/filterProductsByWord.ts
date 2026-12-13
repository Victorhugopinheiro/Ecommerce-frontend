import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import api from "@/service/api";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export const FILTER_PRODUCTS_ROUTE = "/api/products/filter";

const FILTER_DEBOUNCE_MS = 300;

const filteredProductSchema = z.object({
  _id: z.string().min(1),
  name: z.string().min(1),
  price: z.number().finite().nullish(),
  image: z.array(z.unknown()).nullish(),
  models: z
    .array(
      z.object({
        image: z.string().min(1).nullish(),
        price: z.number().finite().nullish(),
      })
    )
    .nullish(),
});

const filterProductsResponseSchema = z.object({
  success: z.literal(true),
  products: z.array(z.unknown()),
});

export type FilteredProduct = z.infer<typeof filteredProductSchema>;

function readFilteredProducts(data: unknown): FilteredProduct[] {
  const parsed = filterProductsResponseSchema.safeParse(data);

  if (!parsed.success) {
    throw new Error("Resposta do filtro incompleta.");
  }

  return parsed.data.products.flatMap((product) => {
    const item = filteredProductSchema.safeParse(product);
    return item.success ? [item.data] : [];
  });
}

async function fetchFilteredProducts(word: string) {
  const response = await api.get(FILTER_PRODUCTS_ROUTE, {
    params: { word },
  });

  return readFilteredProducts(response.data);
}

export function useFilterProductsByWord(word: string) {
  const term = useDebouncedValue(word.trim(), FILTER_DEBOUNCE_MS);

  const query = useQuery({
    queryKey: ["products", "filter", term],
    enabled: term.length > 0,
    retry: false,
    queryFn: () => fetchFilteredProducts(term),
  });

  return { term, ...query };
}
