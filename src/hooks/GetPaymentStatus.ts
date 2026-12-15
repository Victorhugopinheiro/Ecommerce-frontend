import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import api from "@/service/api";

export const paymentStatusSchema = z.object({
  success: z.literal(true),
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]),
  status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]),
});

export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

const terminalPaymentStatuses = new Set<PaymentStatus["paymentStatus"]>([
  "paid",
  "failed",
  "refunded",
]);

export function usePaymentStatusHook(
  orderId: string | undefined,
  polling = true
) {
  const enabled = typeof orderId === "string" && orderId.length > 0 && polling;

  return useQuery({
    queryKey: ["payment-status", orderId],
    enabled,
    retry: false,
    refetchInterval: (query) => {
      const paymentStatus = query.state.data?.paymentStatus;
      if (paymentStatus && terminalPaymentStatuses.has(paymentStatus))
        return false;
      return 5000;
    },
    queryFn: async () => {
      if (!orderId) throw new Error("Pedido não encontrado.");

      const response = await api.get(
        `/api/orders/${encodeURIComponent(orderId)}/payment`
      );
      const parsed = paymentStatusSchema.safeParse(response.data);
      if (!parsed.success) {
        throw new Error("Não foi possível consultar o pagamento.");
      }

      return parsed.data;
    },
  });
}
