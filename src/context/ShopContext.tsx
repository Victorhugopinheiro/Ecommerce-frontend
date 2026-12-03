"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { AuthContext } from "./authContext";
import axios from "axios";
import { useGettingProductCartHook } from "@/hooks/GettingProductCart";
import { useAddProductCartHook } from "@/hooks/AddProductCart";
import { useRemoveProductCartHook } from "@/hooks/RemoveProductCart";
import { useGettingProductsHook } from "@/hooks/gettingProducts";
import { Product } from "@/types/mongoose.gen";

export interface CartItem {
    productId: string;
    size: string;
    quantity: number;
    name?: string;
    price?: number;
    model?: string;
}

interface ShopContextType {
    currency: string;
    setCurrency: (currency: string) => void;

    fee: string;
    setFee: (fee: string) => void;

    feeId: string;
    setFeeId: (feeId: string) => void;

    search?: string;
    setSearch?: (search: string) => void;

    showSearch?: boolean;
    setShowSearch?: (show: boolean) => void;

    cart?: CartItem[];
    setCart?: (cart: CartItem[]) => void;

    addToCart?: (item: CartItem) => void;

    removeProduct?: (productId: string, size: string) => void;
    totalItems?: () => number;

    totalValue?: number;
    setTotalValue?: (total: number) => void;

    cartToggle: boolean;
    setCartToggle: (toggle: boolean) => void;

    fetchedProducts?: Product[];
}

const emptyCart: CartItem[] = [];

export const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider = ({ children }: { children: React.ReactNode }) => {
    const { authenticated } = useContext(AuthContext)!;

    const { data: fetchedProductCart } = useGettingProductCartHook(authenticated);

    const { mutate: addToCartMutation } = useAddProductCartHook();
    const { mutateAsync: removeFromCart } = useRemoveProductCartHook();

    const { data: fetchedProducts } = useGettingProductsHook({category: null});

    const [currency, setCurrency] = useState<string>("R$");
    const [fee, setFee] = useState<string>("0");
    const [feeId, setFeeId] = useState<string>("");
    const [cartToggle, setCartToggle] = useState<boolean>(false);

    const [search, setSearch] = useState<string>("");
    const [showSearch, setShowSearch] = useState<boolean>(true);

    const cart = fetchedProductCart?.cart ?? emptyCart;
    const totalValue = fetchedProductCart?.total ?? 0;

    const addToCart = async (item: CartItem) => {
       

       

        try {
            void addToCartMutation({ productId: item.productId, quantity: item.quantity, size: item.size, name: item.name, model: item.model });

        } catch (error) {
            toast.error("Erro ao adicionar produto ao carrinho.");
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                ;
            }
        }
    }

    const removeProduct = async (productId: string, size: string) => {
        if (!authenticated) return;

        const line = cart.find((item) => item.productId === productId && item.size === size);
        const lineQuantity = line?.quantity ?? 1;

        try {
            await removeFromCart({
                productId,
                size,
                quantity: lineQuantity,
                name: line?.name,
                model: line?.model,
                lineQuantity,
            });
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                return;
            }
        }
    }

    const totalItems = () => totalValue;

    useEffect(() => {
        const raw = localStorage.getItem("selectedShipping");
        if (!raw) return;

        try {
            const shipping = JSON.parse(raw) as { price?: string | number; id?: string };
            if (shipping.price != null) setFee(String(shipping.price));
            if (shipping.id != null) setFeeId(String(shipping.id));
        } catch {
            // Frete salvo inválido: mantém os valores iniciais.
        }
    }, []);

    return (
        <ShopContext.Provider value={{
            currency, setCurrency,
            fee, setFee,
            search, setSearch, setShowSearch, showSearch,
            cart, addToCart, removeProduct, totalItems, totalValue,
            feeId, setFeeId, cartToggle, setCartToggle, fetchedProducts
        }}>
            {children}
        </ShopContext.Provider>
    );
};
