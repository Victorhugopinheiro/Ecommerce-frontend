"use client";

import { useContext } from "react"
import ImgModel from "../../components/imgModel"
import Tittle from "../../components/Tittle"
import { ShopContext } from "../../context/ShopContext"
import type { ShowcaseItem } from "@/hooks/gettingHomeShowcase"
import { ProductScroll } from "./ProductScroll"


function LastestsCollections({ products }: { products: ShowcaseItem[] }) {
    const { currency } = useContext(ShopContext)!

    if (products.length === 0) {
        return null
    }

    return (
        <div className="my-8">

            <div className="flex justify-center items-center flex-col ">
                <Tittle title1="MAIS" title2="VENDIDOS" />

             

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
    )
}

export default LastestsCollections
