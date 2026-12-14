import type { Metadata } from "next";
import { ConfirmedHeader } from "./_components/confirmed-header";
import { CardConfirmationContent } from "./_components/content";

export const metadata: Metadata = {
  title: "Pagamento confirmado",
};

export default function CardConfirmationPage() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-white">
      <ConfirmedHeader />
      <CardConfirmationContent />
    </div>
  );
}
