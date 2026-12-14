import type { Metadata } from "next";
import { PixPaymentContent } from "./_components/content";
import { PixNavbar } from "./_components/pix-navbar";

export const metadata: Metadata = {
  title: "Pagamento Pix",
};

export default function PixPaymentPage() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[#f2f2f2]">
      <PixNavbar />
      <PixPaymentContent />
    </div>
  );
}
