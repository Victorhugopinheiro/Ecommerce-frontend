import { CheckIcon } from "lucide-react";

type OrderSuccessProps = {
  orderId: string;
  email: string;
};

export function OrderSuccess({ orderId, email }: OrderSuccessProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-emerald-500 text-white">
        <CheckIcon className="size-8" strokeWidth={3} aria-hidden />
      </div>
      <p className="mt-6 text-lg font-bold text-black">
        Seu pedido #{orderId} foi realizado com sucesso!
      </p>
      <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500">
        Enviamos a confirmação para o seu e-mail:{" "}
        <span className="font-semibold text-neutral-800">{email}</span>
      </p>
    </div>
  );
}
