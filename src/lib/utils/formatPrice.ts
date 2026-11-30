"use client";

import { ShopContext } from "@/context/ShopContext";
import { useContext } from "react";




export const formatPrice = (price: number) => {

    console.log("price", price);


    const { currency } = useContext(ShopContext)!;
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(price).replace(".", ",");
};


