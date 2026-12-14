import { formatCartPrice } from "@/components/cart/cart-display";
import { maskCep } from "@/app/(withNav)/checkout/checkout-schema";
import type { CardConfirmation } from "@/hooks/CreateCardOrder";

type OrderDetailsProps = {
  confirmation: CardConfirmation;
};

export function OrderDetails({ confirmation }: OrderDetailsProps) {
  const { address } = confirmation;
  const streetLine = [address.street, address.number, address.complement].filter(Boolean).join(", ");
  const placeLine = [address.neighborhood, address.city, address.state].filter(Boolean).join(", ");

  return (
    <div className="flex flex-col">
      <section className="border-b border-neutral-200 py-6">
        <h2 className="text-xs font-semibold tracking-wide text-neutral-500">ENDEREÇO DE ENTREGA</h2>
        <p className="mt-3 text-sm leading-6 text-neutral-800">{streetLine}</p>
        <p className="text-sm leading-6 text-neutral-800">{placeLine}</p>
        <p className="text-sm leading-6 text-neutral-800">CEP: {maskCep(address.zipCode)}</p>
      </section>

      <section className="border-b border-neutral-200 py-6">
        <h2 className="text-xs font-semibold tracking-wide text-neutral-500">PRAZO DE ENTREGA</h2>
        <p className="mt-3 text-sm text-neutral-800">até {confirmation.deadlineDays} dias úteis</p>
      </section>

      <section className="border-b border-neutral-200 py-6">
        <h2 className="text-xs font-semibold tracking-wide text-neutral-500">FORMA DE PAGAMENTO</h2>
        <div className="mt-3 flex items-start justify-between gap-4 text-sm text-neutral-800">
          <p>Cartão de crédito</p>
          <p className="shrink-0 font-semibold text-black">
            Total: {formatCartPrice(confirmation.currency, confirmation.total)}
          </p>
        </div>
      </section>
    </div>
  );
}
