import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function WithNavLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <Suspense fallback={null}>
                <Navbar />
            </Suspense>
            {children}
            <Suspense fallback={null}>
                <Footer />
            </Suspense>
        </>
    );
}
