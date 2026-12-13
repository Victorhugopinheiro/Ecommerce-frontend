"use client";

import { useContext, type ReactNode } from "react";
import Link from "next/link";
import {
  useFilterProductsByWord,
  type FilteredProduct,
} from "@/hooks/filterProductsByWord";
import { ShopContext } from "@/context/ShopContext";

type ProductSearchResultsProps = {
  word: string;
};

function productImage(product: FilteredProduct) {
  const image = product.image?.find(
    (item): item is string => typeof item === "string" && item.length > 0
  );

  if (image) {
    return image;
  }

  return product.models?.find((model) => model.image)?.image ?? "";
}

function productPrice(product: FilteredProduct) {
  if (typeof product.price === "number") {
    return product.price;
  }

  const modelPrices = (product.models ?? [])
    .map((model) => model.price)
    .filter((price): price is number => typeof price === "number");

  if (modelPrices.length === 0) {
    return null;
  }

  return Math.min(...modelPrices);
}

function formatPrice(value: number) {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function ResultsPanel({ children }: { children: ReactNode }) {
  return (
    <div className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded border border-gray-200 bg-white text-left shadow-lg">
      {children}
    </div>
  );
}

export function ProductSearchResults({ word }: ProductSearchResultsProps) {
  const typedWord = word.trim();
  const {
    term,
    data: products = [],
    isError,
    isFetching,
  } = useFilterProductsByWord(word);
  const { setSearch } = useContext(ShopContext)!;

  if (typedWord.length === 0) {
    return null;
  }

  const isCurrentTerm = term === typedWord;

  if (!isCurrentTerm || (isFetching && products.length === 0)) {
    return (
      <ResultsPanel>
        <p className="px-4 py-3 text-sm text-gray-500">Buscando...</p>
      </ResultsPanel>
    );
  }

  if (isError) {
    return (
      <ResultsPanel>
        <p className="px-4 py-3 text-sm text-gray-500">
          Não foi possível buscar os produtos.
        </p>
      </ResultsPanel>
    );
  }

  if (products.length === 0) {
    return (
      <ResultsPanel>
        <p className="px-4 py-3 text-sm text-gray-500">
          Nenhum produto encontrado
        </p>
      </ResultsPanel>
    );
  }

  return (
    <ResultsPanel>
      <ul className="max-h-80 overflow-y-auto">
        {products.map((product) => {
          const price = productPrice(product);
          const image = productImage(product);

          return (
            <li key={product._id}>
              <Link
                onClick={() => {
                  setSearch!("");
                }}
                href={`/product/${product._id}`}
                className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50"
              >
                {image ? (
                  <img
                    src={image}
                    alt=""
                    className="h-12 w-12 rounded object-contain"
                  />
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-gray-800">
                    {product.name}
                  </span>
                  {price !== null ? (
                    <span className="block text-sm font-semibold text-black">
                      R$ {formatPrice(price)}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </ResultsPanel>
  );
}
