import { ChevronDownIcon, LockIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function PixNavbar() {
  return (
    <header className="bg-background">
      <Separator />
      <div className="relative flex h-16 items-center justify-end px-6 sm:px-10">
        <div
       
          className="absolute left-1/2 -translate-x-1/2 rounded-full"
        >
          <span className="text-2xl font-bold">CARVERNADONERD</span>
        </div>
        <p className="flex items-center gap-2 text-[11px] leading-tight font-semibold tracking-wide text-neutral-900">
          <LockIcon className="size-4" aria-hidden />
          <span>
            PAGAMENTO
            <br />
            100% SEGURO
          </span>
        </p>
      </div>
      <Separator />
    </header>
  );
}
