import { useQuery } from "@tanstack/react-query";
import api from "@/service/api";

type UserOrderShippingAddress = {
    street: string;
    number: string;
    neighborhood: string;
    complement: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    ibgeCode: string;
    phone: string;
};

type UserOrderShipping = {
    serviceId: string;
    serviceName: string;
    price: number;
    deadline: number;
};

type UserOrderItem = {
    productId: string;
    quantity: number;
    model: string;
    price: number;
    _id: string;
};

type UserOrderIdentity = {
    fullName: string;
    email: string;
    cpf: string;
    phone: string;
};

export type UserOrder = {
    shippingAddress: UserOrderShippingAddress;
    shipping: UserOrderShipping;
    _id: string;
    userId: string;
    items: UserOrderItem[];
    totalAmount: number;
    status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
    paymentMethod: string;
    paymentStatus: "pending" | "paid" | "failed" | "refunded";
    date: number;
    checkoutStatus: "pending" | "paid" | "failed";
    createdAt: string;
    updatedAt: string;
    pixQrCodeId?: string;
    identity: UserOrderIdentity;
};

type UserOrdersResponse = {
    success: boolean;
    orders: UserOrder[];
};

export function useGettingUserOrdersHook(enabled: boolean, userId?: string) {
    return useQuery({
        queryKey: ["user-orders", userId ?? "session"],
        enabled,
        retry: false,
        queryFn: async () => {
            const response = await api.post<UserOrdersResponse>(
                "/api/orders/user-orders",
                userId ? { userId } : {},
            );

            if (!response.data.success || !Array.isArray(response.data.orders)) {
                throw new Error("Erro ao carregar pedidos.");
            }

            return response.data.orders;
        },
        
    });
}
