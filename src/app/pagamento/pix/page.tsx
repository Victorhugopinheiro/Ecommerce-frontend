import type { Metadata } from "next";
import { SiteNavbar } from "@/components/site-navbar";
import { PixPaymentContent } from "./_components/content";

export const metadata: Metadata = {
  title: "Pagamento Pix",
};

export default function PixPaymentPage() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[#f2f2f2]">
      <SiteNavbar />
      <PixPaymentContent />
    </div>
  );
}
