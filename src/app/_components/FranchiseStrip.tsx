"use client";

import { useContext } from "react";
import ImgModel from "../../components/imgModel";
import Tittle from "../../components/Tittle";
import { ShopContext } from "../../context/ShopContext";
import type { ShowcaseItem } from "@/hooks/gettingHomeShowcase";
import Image from "next/image";
import banner from "../../../public/bannerChooseYourSideDesktop.jpg";
import bannerMobile from "../../../public/bannerChooseYourSideMobile.jpg";

function FranchiseStrip({ title, products }: { title: string; products: ShowcaseItem[] }) {
    const { currency } = useContext(ShopContext)!;

    if (products.length === 0) {
        return null;
    }

    return (
        <div className="my-8">
            <Image priority quality={100} src={banner.src} alt={title} width={1520} height={640} className="hidden rounded-lg m-auto md:block h-auto  object-cover" />
            <Image priority quality={100} src={bannerMobile.src} alt={title} width={1080} height={1350} className="block md:hidden rounded-lg h-auto w-full object-cover" />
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
