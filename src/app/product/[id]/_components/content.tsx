"use client";



import { useContext, useEffect, useState } from "react";

import {
  CreditCard,
  Minus,
  Package2,
  Plus,
  ShoppingCart,
  ShieldCheck,
  Star,
  Truck,
  RefreshCcw,
} from "lucide-react";


import quality_icon from "../../../../../public/quality_icon.png";
import { ShopContext } from "../../../../context/ShopContext";
import RelatedProducts from "./RelatedProducts";
import { CustomerReviews } from "./customer-reviews";
import { ProductDescription } from "./product-description";

import Image from "next/image";
import { useProductDetail } from "@/hooks/ProductDetail";
import { useGettingReviewsHook } from "@/hooks/gettingReviews";
import { Button } from "@/components/ui/button";
import type { ProductModelField } from "@/types/mongoose.gen";

type ProductContentProps = {
  productId: string;
};

type GalleryItem =
  | { kind: "image"; src: string }
  | { kind: "video"; src: string };

function getGalleryItems(product?: {
  image?: unknown[];
  models?: { image?: string }[];
  video?: { url?: string; placement?: string };
}): GalleryItem[] {
  if (!product) {
    return [];
  }

  const showcaseImages = (product.image ?? []).filter(
    (image): image is string => typeof image === "string" && image.length > 0,
  );
  const modelImages = (product.models ?? [])
    .map((model) => model.image)
    .filter((image): image is string => Boolean(image));

  const items: GalleryItem[] = [
    ...new Set([...showcaseImages, ...modelImages]),
  ].map((src) => ({ kind: "image", src }));

  if (product.video?.placement === "gallery" && product.video.url) {
    items.push({ kind: "video", src: product.video.url });
  }

  return items;
}

export function ProductContent({ productId }: ProductContentProps) {




  const { data: product, isLoading: isLoadingProductDetail, isError: isErrorProductDetail } = useProductDetail(productId);
  const { data: reviews = [], isLoading: isLoadingReviews } = useGettingReviewsHook(productId);





  const formatPrice = (price: number) => {





    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price).replace(".", ",");
  };



  const [selectedModel, setSelectedModel] = useState<ProductModelField | null>(null);

  const {  addToCart, setCartToggle  } = useContext(ShopContext)!;


  const [selectedImage, setSelectedImage] = useState("");
  const [sizeSelected, setSizeSelected] = useState("")
  const [quantity, setQuantity] = useState(1)

  const galleryItems = getGalleryItems(product);
  const selectedItem =
    galleryItems.find((item) => item.src === selectedImage) ?? galleryItems[0];


  const price = product?.price ?? product?.models?.[0]?.price ?? 0;
  const [selectedProductPrice, setSelectedProductPrice] = useState<number>();
  const sellingPrice = selectedProductPrice ?? price;
  const originalPrice = Number((sellingPrice * 1.25).toFixed(2));
  const discountPercent =
    originalPrice > 0 ? Math.round((1 - sellingPrice / originalPrice) * 100) : 0;


  useEffect(() => {
    if (!product) {
      return;
    }

    setSelectedImage(getGalleryItems(product)[0]?.src || "");
    setSizeSelected("");
    setQuantity(1);
    setSelectedModel(product.models?.[0] ?? null);
    setSelectedProductPrice(product.models?.[0]?.price ?? product.price);
  }, [product]);

  if (!product) {
    return <div className="text-center ">Produto não encontrado</div>;
  }




  const activeModel = selectedModel ?? product.models?.[0] ?? null;

  function handleSelectedModel(model: ProductModelField) {
    setSelectedModel(model);
    setSelectedImage(model.image);
    setSelectedProductPrice(model.price ?? price);
  }

  function handleAddToCart() {
   
    if (addToCart) {


   
      setCartToggle(true);
   



    
      addToCart({
        productId,
        quantity,
        size: sizeSelected,
        name: product?.name,
        model: activeModel?.name,
      });
    }


  }


  return (
    <div>
      <main data-product-id={productId} />
      <div className="mx-auto flex w-full max-w-[1680px] flex-col px-3 py-4 sm:px-5 lg:px-8 lg:py-6 xl:px-10">
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(28rem,1fr)] lg:gap-5">
          <div className="order-1  flex min-w-0 flex-col gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5 sm:p-4 lg:col-start-1 lg:row-start-1 lg:flex-row lg:items-start">
            <div className="order-2 flex gap-2 overflow-x-auto lg:order-1 lg:max-h-160 lg:w-24 lg:shrink-0 lg:flex-col lg:overflow-y-auto">
              {galleryItems.map((item, index) => (
                <button
                  type="button"
                  key={item.src}
                  onClick={() => setSelectedImage(item.src)}
                  aria-label={
                    item.kind === "video"
                      ? `Ver vídeo de ${product.name}`
                      : `Ver foto ${index + 1} de ${product.name}`
                  }
                  aria-pressed={selectedItem?.src === item.src}
                  className={`relative size-16 shrink-0 overflow-hidden rounded-lg border transition-colors lg:size-24 ${selectedItem?.src === item.src ? "border-black" : "border-gray-200 hover:border-gray-400"}`}
                >
                  {item.kind === "video" ? (
                    <video
                      src={item.src}
                      muted
                      playsInline
                      preload="metadata"
                      className="pointer-events-none h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      fill
                      src={item.src}
                      alt=""
                      sizes="(max-width: 1023px) 64px, 96px"
                      className="object-cover"
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="relative order-1 aspect-square w-full min-w-0 overflow-hidden rounded-xl bg-neutral-50 lg:order-2">
              {selectedItem?.kind === "video" ? (
                <video
                  key={selectedItem.src}
                  src={selectedItem.src}
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : selectedItem ? (
                <Image
                  key={selectedItem.src}
                  fill
                  src={selectedItem.src}
                  alt={product.name}
                  sizes="(max-width: 1023px) 100vw, 70vw"
                  className="object-contain"
                  {...(selectedItem.src === galleryItems[0]?.src
                    ? { preload: true }
                    : { loading: "eager" as const })}
                />
              ) : null}
            </div>
          </div>

          <div className="order-2 flex w-full flex-col gap-6 rounded-2xl bg-white h-full max-h-210 p-6 shadow-sm ring-1 ring-black/5 lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:w-full lg:self-start">
            <div className="space-y-3">
              <h1 className="text-3xl font-semibold text-gray-900 md:text-4xl">{product.name}</h1>

              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="size-4 fill-current" />
                  ))}
                </div>
                <span className="text-gray-900">({reviews.length})</span>
                <span>•</span>
                <span>Frete calculado no checkout</span>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <p className="text-3xl font-bold text-gray-900">{formatPrice(sellingPrice)}</p>
              <p className="text-lg text-gray-400 line-through">{formatPrice(originalPrice)}</p>
              <span className="rounded-lg bg-black px-3 py-2 text-sm font-semibold text-white">
                {discountPercent}% OFF
              </span>
            </div>



            {product.models && (
              <div className="flex flex-wrap gap-1">
                {product.models?.map((model, index) => (
                  <Button onClick={() => handleSelectedModel(model)} key={index} variant="outline" className={`flex  text-sm font-medium uppercase tracking-wide w-fit border rounded-md border-b-gray-100  p-2 ${activeModel?.name === model.name ? "border-black bg-black text-white" : "border-gray-300 bg-white text-gray-900 hover:border-gray-500"}`}>
                    <p className={` flex  text-sm font-medium uppercase tracking-wide w-fit    p-2 ${activeModel?.name === model.name ? "text-white" : "text-gray-900"}`}> {model.name}</p>
                  </Button>
                ))}
              </div>
            )}

            <div className="h-px w-full bg-gray-200" />

            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-medium uppercase tracking-wide text-gray-500">Tamanho</p>
                <div className="flex flex-wrap gap-3">
                  {product.sizes?.map((size, index) => (
                    <button
                      type="button"
                      onClick={() => setSizeSelected(size)}
                      key={index}
                      className={`min-w-28 rounded-2xl border px-6 py-3 text-base transition-colors ${sizeSelected === size
                        ? "border-black bg-black text-white"
                        : "border-gray-300 bg-white text-gray-900 hover:border-gray-500"
                        }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">


              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex items-center rounded-2xl border border-gray-300">
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    className="px-4 py-4 text-gray-600 transition-colors hover:bg-gray-100"
                    aria-label="Diminuir quantidade"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="min-w-12 px-4 text-center text-base font-medium text-gray-900">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => current + 1)}
                    className="px-4 py-4 text-gray-600 transition-colors hover:bg-gray-100"
                    aria-label="Aumentar quantidade"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-black px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-green-700"
                >
                  <ShoppingCart className="size-5" />
                  Adicionar ao carrinho
                </button>
              </div>
            </div>

            <div className="grid gap-3 ">
              <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-4">
                <Truck className="size-5 shrink-0 text-green-700" />
                <p className="text-sm font-semibold text-gray-900">
                  FRETE GRÁTIS <span className="font-normal text-gray-600">a partir de R$ 199</span>
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-4">
                  <Package2 className="size-5 shrink-0 text-gray-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Categoria</p>
                    <p className="text-sm font-semibold text-gray-900">{product.category}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-4">
                  <ShieldCheck className="size-5 shrink-0 text-gray-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Garantia</p>
                    <p className="text-sm font-semibold text-gray-900">Troca fácil em até 7 dias</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-px overflow-hidden rounded-2xl border border-gray-200 bg-gray-200 sm:grid-cols-3">
                <div className="flex flex-col items-center gap-2 bg-white px-4 py-5 text-center">
                  <RefreshCcw className="size-5 text-gray-700" />
                  <p className="text-sm text-gray-500">1ª troca grátis</p>
                  <p className="text-sm font-semibold text-gray-900">Em até 7 dias</p>
                </div>

                <div className="flex flex-col items-center gap-2 bg-white px-4 py-5 text-center">
                  <CreditCard className="size-5 text-gray-700" />
                  <p className="text-sm text-gray-500">Desconto extra</p>
                  <p className="text-sm font-semibold text-gray-900">No PIX</p>
                </div>

                <div className="flex flex-col items-center gap-2 bg-white px-4 py-5 text-center">
                  <ShoppingCart className="size-5 text-gray-700" />
                  <p className="text-sm text-gray-500">Parcele em até</p>
                  <p className="text-sm font-semibold text-gray-900">3x sem juros</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <Image className="size-5" src={quality_icon.src} alt="" width={20} height={20} />
              <p>Produto 100% original com acabamento de qualidade.</p>
            </div>
          </div>

          <div className="order-3 w-full min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6 lg:col-start-1 lg:row-start-2">
            <ProductDescription
              title={product.name}
              description={product.description}
              characteristics={product.characteristics}
              benefits={product.benefits}
              video={product.video}
            />
          </div>
          <div className="order-4 w-full min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6 lg:col-start-1 lg:row-start-3">
            <CustomerReviews key={productId} reviews={reviews} isLoading={isLoadingReviews} />
          </div>
        </div>

        <RelatedProducts category={product.category} productId={productId} />

      </div>
    </div>
  );
}
