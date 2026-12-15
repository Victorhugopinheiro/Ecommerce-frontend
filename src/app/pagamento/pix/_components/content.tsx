"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  readPixPaymentServerSnapshot,
  readPixPaymentSnapshot,
  subscribePixPayment,
} from "@/hooks/CreatePixOrder";
import { usePaymentStatusHook } from "@/hooks/GetPaymentStatus";
import { PixCopyCode } from "./pix-copy-code";
import { PixQrCard } from "./pix-qr-card";
import { PixWaiting } from "./pix-waiting";

export function PixPaymentContent() {
  const read = useSyncExternalStore(
    subscribePixPayment,
    readPixPaymentSnapshot,
    readPixPaymentServerSnapshot
  );
  const [isCountdownDone, setIsCountdownDone] = useState(false);
  const handleExpire = useCallback(() => setIsCountdownDone(true), []);
  const orderId = read.status === "ready" ? read.payment.orderId : undefined;
  const paymentStatus = usePaymentStatusHook(orderId, !isCountdownDone);

  if (read.status === "pending") return <div className="flex flex-1" />;

  if (read.status === "missing") {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-3 px-6 py-16">
        <h1 className="text-xl font-semibold text-black">
          Pagamento Pix indisponível
        </h1>
        <p className="text-sm leading-6 text-neutral-600">
          Este pagamento não está disponível nesta aba. Volte ao checkout para
          gerar um novo Pix.
        </p>
        <Link
          href="/checkout"
          className="text-sm font-medium text-[#2456d6] underline"
        >
          Voltar ao checkout
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-1 items-center justify-center px-6 py-10">
      <div className="m-auto flex w-full max-w-6xl flex-col items-center gap-12 lg:flex-row lg:items-center lg:justify-center lg:gap-28">
        <div className="w-full max-w-[26rem]">
          <PixWaiting
            expirationDate={read.payment.expirationDate}
            paymentStatus={paymentStatus.data?.paymentStatus}
            onExpire={handleExpire}
          />
        </div>
        <div className="w-full max-w-[26rem]">
          <PixQrCard
            encodedImage={read.payment.encodedImage}
            payload={read.payment.payload}
          />
          <PixCopyCode payload={read.payment.payload} />
        </div>
      </div>
    </div>
  );
}
