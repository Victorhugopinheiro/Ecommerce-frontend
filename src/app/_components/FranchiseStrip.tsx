"use client";

import { useContext } from "react";
import ImgModel from "../../components/imgModel";
import Tittle from "../../components/Tittle";
import { ShopContext } from "../../context/ShopContext";
import type { ShowcaseItem } from "@/hooks/gettingHomeShowcase";
import Image from "next/image";
import { ProductScroll } from "./ProductScroll";
import banner from "../../../public/bannerChooseYourSideDesktop.jpg";
import bannerMobile from "../../../public/bannerChooseYourSideMobile.jpg";

function FranchiseStrip({ title, products, bannerDesktop, bannerMobile }: { title: string; products: ShowcaseItem[]; bannerDesktop: string; bannerMobile: string }) {
    const { currency } = useContext(ShopContext)!;

    if (products.length === 0) {
        return null;
    }

    return (
        <div className=" my-10 md:my-20">
            <Image priority quality={100} src={bannerDesktop} alt={title} width={1520} height={640} className="hidden rounded-lg m-auto md:block h-auto  object-cover" />
            <Image priority quality={100} src={bannerMobile} alt={title} width={1080} height={1350} className="block md:hidden rounded-lg h-auto w-full object-cover" />
            <div className="container mx-auto">
                <div className="flex text-center flex-col items-center justify-center">
                    <Tittle title1="" title2={title} />
                </div>
                <ProductScroll>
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
                </ProductScroll>
            </div>
        </div>
    );
}

export default FranchiseStrip;
