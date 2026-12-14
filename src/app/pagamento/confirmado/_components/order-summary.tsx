import { formatCartPrice } from "@/components/cart/cart-display";
import type { CardConfirmation } from "@/hooks/CreateCardOrder";

type OrderSummaryProps = {
  currency: string;
  items: CardConfirmation["items"];
};

export function OrderSummary({ currency, items }: OrderSummaryProps) {
  return (
    <section className="mt-10 border-t border-neutral-200 pt-6">
      <h2 className="text-xs font-semibold tracking-wide text-neutral-500">RESUMO DO PEDIDO</h2>
      <ul className="mt-2">
        {items.map((item, index) => (
          <li key={`${item.name}-${index}`} className="flex items-center gap-4 border-b border-neutral-200 py-4">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-neutral-100">
              {item.image ? (
                <img src={item.image} alt="" className="size-full object-contain" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-black">{item.name}</p>
              <p className="mt-1 text-sm text-neutral-500">
                Qtd: {item.quantity} x {formatCartPrice(currency, item.price)}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold text-black">
              {formatCartPrice(currency, item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
