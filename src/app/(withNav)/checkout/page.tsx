import type { Metadata } from "next";
import { CheckoutContent } from "@/app/(withNav)/checkout/_components/content";

export const metadata: Metadata = {
    title: "Finalizar compra",
};

export default function CheckoutPage() {
    return (
        <div className="flex-1 bg-white">
            <CheckoutContent />
        </div>
    )
}
