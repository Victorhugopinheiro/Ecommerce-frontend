"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, LayoutGrid, List } from "lucide-react";
import ImgModel from "@/components/imgModel";
import { useGettingProductsHook } from "@/hooks/gettingProducts";
import type { Product } from "@/types/mongoose.gen";

type CollectionContentProps = {
  category?: string;
  subCategory?: string;
};

type SortOrder = "price-asc" | "price-desc";
type ViewMode = "grid" | "list";

function productPrice(product: Product) {
  const price = product.price ?? product.models?.[0]?.price ?? 0;
  return Number.isFinite(price) ? price : 0;
}

function productImage(product: Product) {
  const image = product.image?.[0];
  if (typeof image === "string" && image.length > 0) {
    return image;
  }

  return product.models?.[0]?.image ?? "";
}

export function CollectionContent({ category }: CollectionContentProps) {
  const title = category ?? "Coleção";
  
  const [sortOrder, setSortOrder] = useState<SortOrder>("price-asc");
  const [view, setView] = useState<ViewMode>("grid");
  const { data: fetchedProducts, isPending } = useGettingProductsHook({
    category,
  });
  console.log(fetchedProducts);

  const products = useMemo(() => {
    const list = [...(fetchedProducts ?? [])];

    list.sort((left, right) => {
      const difference = productPrice(left) - productPrice(right);
      return sortOrder === "price-asc" ? difference : -difference;
    });

    return list;
  }, [fetchedProducts, sortOrder]);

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
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value as SortOrder)}
              className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700"
            >
              <option value="price-asc">Preço, do menor ao maior</option>
              <option value="price-desc">Preço, do maior ao menor</option>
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
