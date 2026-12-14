import Image from "next/image";
import { CameraIcon } from "lucide-react";
import { formatPixAmount, pixQrSrc, readPixAmount } from "./pix-amount";

type PixQrCardProps = {
  encodedImage: string;
  payload: string;
};

export function PixQrCard({ encodedImage, payload }: PixQrCardProps) {
  const src = pixQrSrc(encodedImage);
  const amount = readPixAmount(payload);
  const amountLabel = amount == null ? null : formatPixAmount(amount);

  return (
    <section className="w-full bg-white px-8 py-8 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <p className="text-center text-base leading-6 text-neutral-700">
        Abra seu aplicativo de pagamento onde você utiliza o Pix e escolha a opção{" "}
        <span className="text-[#2456d6] underline">Ler QR Code</span>
      </p>
      <p className="mt-5 flex items-center justify-center gap-2 text-center text-base text-neutral-600">
        <CameraIcon className="size-4" aria-hidden />
        Aponte a câmera do seu celular
      </p>
      {src ? (
        <Image
          src={src}
          alt="QR Code do Pix"
          width={288}
          height={288}
          unoptimized
          className="mx-auto mt-6 size-72 max-w-full"
        />
      ) : null}
      {amountLabel ? (
        <p className="mt-6 text-center text-base text-neutral-800">
          Valor do Pix <strong className="font-bold text-black">{amountLabel}</strong>
        </p>
      ) : null}
      <div className="mt-6 text-center">
        <p className="text-xs text-neutral-500">Pix processado por</p>
        <p className="text-4xl leading-none font-extrabold tracking-tight text-[#00c853]">
          ASAAS
        </p>
      </div>
    </section>
  );
}
