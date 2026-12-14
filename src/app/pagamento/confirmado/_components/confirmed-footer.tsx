import Link from "next/link";
import { LockIcon } from "lucide-react";

export function ConfirmedFooter() {
  return (
    <footer className="mt-8 flex flex-col items-center gap-8 pb-8">
      <Link
        href="/minhaConta/orders"
        className="flex h-12 w-full items-center justify-center rounded-md bg-black text-sm font-semibold tracking-wide text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        ACOMPANHAR PEDIDO
      </Link>
      <div className="flex flex-col items-center gap-2 text-center text-xs text-neutral-500">
        <p className="flex items-center gap-2">
          <LockIcon className="size-3.5" aria-hidden />
          Ambiente 100% seguro
        </p>
        <p>© {new Date().getFullYear()} Carvernadonerd. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
