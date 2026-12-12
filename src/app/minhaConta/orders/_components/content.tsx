"use client";

import { useContext, useState } from "react";
import axios from "axios";
import { AuthContext } from "@/context/authContext";
import { useAddProductCartHook } from "@/hooks/AddProductCart";
import { useGettingProductsHook } from "@/hooks/gettingProducts";
import { useGettingUserOrdersHook, type UserOrder } from "@/hooks/GettingUserOrders";
import { firstProductSize } from "@/components/cart/cart-display";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { Product } from "@/types/mongoose.gen";
import { OrderCard } from "./order-card";

const STATUS_LABEL: Record<UserOrder["status"], string> = {
    pending: "Pendente",
    confirmed: "Confirmado",
    shipped: "Enviado",
    delivered: "Entregue",
    cancelled: "Cancelado",
};

function formatOrderTotal(value: number) {
    const amount = value.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    return `R$${amount} BRL`;
}

function orderImage(products: Product[] | undefined, order: UserOrder) {
    const item = order.items[0];
    if (!item) {
        return { url: undefined, alt: "Produto do pedido" };
    }

    const product = products?.find((entry) => String(entry._id) === String(item.productId));
    const model = product?.models?.find((entry) => entry.name === item.model) ?? product?.models?.[0];
    const firstImage = product?.image?.[0];
    const url =
        model?.image ||
        (typeof firstImage === "string" && firstImage.length > 0 ? firstImage : undefined);

    return {
        url,
        alt: product?.name || item.model || "Produto do pedido",
    };
}

export function OrdersContent() {
    const { authenticated, user } = useContext(AuthContext);
    const { data: orders = [], isLoading, isError, error } = useGettingUserOrdersHook(
        authenticated,
        user?._id,
    );
    const isUnauthorized = isError && axios.isAxiosError(error) && error.response?.status === 401;
    const { data: products } = useGettingProductsHook({ category: null });
    const { mutateAsync } = useAddProductCartHook();
    const [buyingOrderId, setBuyingOrderId] = useState<string | null>(null);

    async function handleBuyAgain(order: UserOrder) {
        setBuyingOrderId(order._id);

        try {
            for (const item of order.items) {
                const product = products?.find((entry) => String(entry._id) === String(item.productId));
                const size = product ? firstProductSize(product) : "";

                await mutateAsync({
                    productId: item.productId,
                    quantity: item.quantity,
                    size: size || item.model,
                    model: item.model,
                    name: product?.name,
                });
            }
        } catch {
            return;
        } finally {
            setBuyingOrderId(null);
        }
    }

    if (!authenticated || isUnauthorized) {
        return (
            <div className="flex-1  px-4 py-8">
                <Empty>
                    <EmptyHeader>
                        <EmptyTitle>Entre na sua conta</EmptyTitle>
                        <EmptyDescription>Seus pedidos aparecem aqui depois do login.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex-1 px-4 py-8">
                <p className="text-sm text-muted-foreground">Carregando pedidos...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex-1 px-4 py-8">
                <Empty>
                    <EmptyHeader>
                        <EmptyTitle>Não foi possível carregar os pedidos</EmptyTitle>
                        <EmptyDescription>Atualize a página e tente de novo.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="flex-1 px-4 py-8">
                <Empty>
                    <EmptyHeader>
                        <EmptyTitle>Nenhum pedido</EmptyTitle>
                        <EmptyDescription>Quando você comprar, o pedido aparece aqui.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-4 px-4 py-8">
            {orders.map((order) => {
                const image = orderImage(products, order);

                return (
                    <OrderCard
                        key={order._id}
                        status={STATUS_LABEL[order.status]}
                        orderNumber={String(order.date)}
                        totalLabel={formatOrderTotal(order.totalAmount)}
                        imageUrl={image.url}
                        imageAlt={image.alt}
                        isBuyingAgain={buyingOrderId === order._id}
                        onBuyAgain={() => {
                            void handleBuyAgain(order);
                        }}
                    />
                );
            })}
        </div>
    );
}
