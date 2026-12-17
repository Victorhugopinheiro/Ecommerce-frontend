"use client";

import { useContext } from "react";
import ImgModel from "../../components/imgModel";
import Tittle from "../../components/Tittle";
import { ShopContext } from "../../context/ShopContext";
import type { ShowcaseItem } from "@/hooks/gettingHomeShowcase";
import Image from "next/image";
import banner from "../../../public/BannerChooseYourSide.jpg";

function FranchiseStrip({ title, products }: { title: string; products: ShowcaseItem[] }) {
    const { currency } = useContext(ShopContext)!;

    if (products.length === 0) {
        return null;
    }

    return (
        <div className="my-8">
            <Image src={banner.src} alt={title} width={1920} height={640} className="h-auto w-full" />
            <div className="container mx-auto">
                <div className="flex flex-col items-center justify-center">
                    <Tittle title1="" title2={title} />
                </div>
                <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
                    {products.map((product) => (
                        <ImgModel
                            key={product._id}
                            url={product.image}
                            title={product.name}
                            price={String(product.price)}
                            currency={currency}
                            id={product._id}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default FranchiseStrip;
