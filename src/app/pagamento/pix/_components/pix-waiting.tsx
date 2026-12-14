"use client";

import { useEffect, useState } from "react";

type PixWaitingProps = {
  expirationDate: string;
};

export function PixWaiting({ expirationDate }: PixWaitingProps) {
  const expiresAt = parsePixExpiration(expirationDate);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = expiresAt ? Math.max(0, expiresAt.getTime() - now) : 0;

  return (
    <div className="w-full max-w-[22rem]">
      <h1 className="text-5xl leading-none font-bold tracking-tight text-black">
        QUASE LÁ...
      </h1>
      <p className="mt-8 text-lg leading-7 text-neutral-800">
        Pague seu Pix dentro de
        <br />
        <span className="font-bold text-black">{formatPixCountdown(remaining)}</span>
        <br />
        para garantir sua compra.
      </p>
      <p className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#f4f1b0] px-5 py-2 text-base text-[#4a4a32]">
        Aguardando pagamento
        <span className="inline-flex gap-0.5" aria-hidden>
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="size-1 rounded-full bg-current motion-safe:animate-pulse"
              style={{ animationDelay: `${index * 160}ms` }}
            />
          ))}
        </span>
      </p>
    </div>
  );
}

function parsePixExpiration(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    Number(match[6]),
  );

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatPixCountdown(remainingMs: number) {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}
