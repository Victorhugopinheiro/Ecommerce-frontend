"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, LayoutGrid, List } from "lucide-react";
import ImgModel from "@/components/imgModel";
import {
  isProductSort,
  useFilterProductsHook,
  type ProductSort,
} from "@/hooks/filterProducts";
import type { Product } from "@/types/mongoose.gen";

type CollectionContentProps = {
  category?: string;
};

type ViewMode = "grid" | "list";

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "price-asc", label: "Preço, do menor ao maior" },
  { value: "price-desc", label: "Preço, do maior ao menor" },
  { value: "best-selling", label: "Mais vendidos" },
  { value: "newest", label: "Mais recentes" },
];

function readSort(value: string | null): ProductSort {
  return isProductSort(value) ? value : "price-asc";
}

function productPrice(product: Product) {
  const modelPrices = (product.models ?? [])
    .map((model) => model?.price)
    .filter((price): price is number => typeof price === "number" && Number.isFinite(price));

  if (modelPrices.length > 0) {
    return Math.min(...modelPrices);
  }

  return typeof product.price === "number" && Number.isFinite(product.price)
    ? product.price
    : 0;
}

function productImage(product: Product) {
  const image = product.image?.[0];
  if (typeof image === "string" && image.length > 0) {
    return image;
  }

  return product.models?.[0]?.image ?? "";
}

export function CollectionContent({ category }: CollectionContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sort = readSort(searchParams.get("sort"));
  const categoryFilter = category ?? searchParams.get("category") ?? undefined;
  const title = categoryFilter ?? "Coleção";
  const [view, setView] = useState<ViewMode>("grid");
  const { data: products = [], isPending } = useFilterProductsHook({
    category: categoryFilter,
    sort,
  });

  function handleSortChange(value: string) {
    const nextSort = readSort(value);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("subCategory");
    params.set("sort", nextSort);
    const query = params.toString();

    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <section className="container mx-auto px-4 py-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-gray-500">
        <Link href="/" className="hover:text-green-900">
          Página inicial
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="text-gray-700">{title}</span>
      </nav>

      <div className="rounded-2xl bg-white p-5 sm:p-6">
        <h1 className="text-xl font-semibold text-slate-500">{title}</h1>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-6 border-b border-gray-100 pb-4">
          <label className="flex items-center gap-2 text-sm text-gray-500">
            Ordenar por:
            <select
              value={sort}
              onChange={(event) => handleSortChange(event.target.value)}
              className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Visualização</span>
            <button
              type="button"
              aria-label="Grade"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={`rounded-md border p-1.5 ${
                view === "grid"
                  ? "border-gray-300 text-gray-800"
                  : "border-transparent text-gray-400"
              }`}
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Lista"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={`rounded-md border p-1.5 ${
                view === "list"
                  ? "border-gray-300 text-gray-800"
                  : "border-transparent text-gray-400"
              }`}
            >
              <List className="size-4" />
            </button>
          </div>
        </div>

        {isPending ? null : products.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">
            Nenhum produto encontrado
          </p>
        ) : (
          <div
            className={
              view === "grid"
                ? "mt-6 grid grid-cols-2 gap-5 lg:grid-cols-4 [&_h2]:line-clamp-1"
                : "mt-6 flex flex-col gap-4 [&_a]:w-full [&_a]:flex-row [&_a]:items-center [&_a]:justify-start [&_a>div:first-child]:w-36 [&_a>div:first-child]:shrink-0 [&_img]:h-28 [&_img]:object-contain [&_h2]:line-clamp-1"
            }
          >
            {products.map((product) => (
              <ImgModel
                key={product._id}
                id={product._id}
                title={product.name}
                price={String(productPrice(product))}
                url={productImage(product)}
                currency="R$"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
