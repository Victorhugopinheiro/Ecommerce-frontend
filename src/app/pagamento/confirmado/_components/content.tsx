"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  readCardConfirmationServerSnapshot,
  readCardConfirmationSnapshot,
  subscribeCardConfirmation,
} from "@/hooks/CreateCardOrder";
import { ConfirmedFooter } from "./confirmed-footer";
import { OrderDetails } from "./order-details";
import { OrderSuccess } from "./order-success";
import { OrderSummary } from "./order-summary";

export function CardConfirmationContent() {
  const read = useSyncExternalStore(
    subscribeCardConfirmation,
    readCardConfirmationSnapshot,
    readCardConfirmationServerSnapshot,
  );

  if (read.status === "pending") return <div className="flex flex-1" />;

  if (read.status === "missing") {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-3 px-6 py-16">
        <h2 className="text-xl font-semibold text-black">Pagamento indisponível</h2>
        <p className="text-sm leading-6 text-neutral-600">
          Este pagamento não está disponível nesta aba. Volte ao checkout para finalizar com cartão.
        </p>
        <Link href="/checkout" className="text-sm font-medium text-[#2456d6] underline">
          Voltar ao checkout
        </Link>
      </div>
    );
  }

  const { confirmation } = read;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-6 py-10">
      <OrderSuccess orderId={confirmation.orderId} email={confirmation.email} />
      <OrderSummary currency={confirmation.currency} items={confirmation.items} />
      <OrderDetails confirmation={confirmation} />
      <ConfirmedFooter />
    </div>
  );
}
