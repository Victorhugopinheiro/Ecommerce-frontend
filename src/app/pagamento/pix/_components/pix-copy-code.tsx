"use client";

import { CopyIcon } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";

type PixCopyCodeProps = {
  payload: string;
};

export function PixCopyCode({ payload }: PixCopyCodeProps) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(payload);
      toast.success("Código copiado.");
    } catch {
      toast.error("Não foi possível copiar o código.");
    }
  }

  return (
    <div className="mt-8 flex flex-col items-center">
      <p className="max-w-sm text-center text-sm leading-6 text-neutral-500">
        Você também pode pagar escolhendo a opção Pix Copia e Cola no seu aplicativo de pagamento
        ou Internet Banking (Banco online). Nesse caso, copie o código clicando no botão abaixo:
      </p>
      <Button
        type="button"
        variant="ghost"
        onClick={handleCopy}
        className="mt-3 h-9 text-neutral-800"
      >
        <CopyIcon aria-hidden />
        Copiar código
      </Button>
    </div>
  );
}
