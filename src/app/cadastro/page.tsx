import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import logo from "../../../public/LogoGta.jpg";
import { SignupContent } from "./_components/content";

export const metadata: Metadata = {
    title: "Criar conta",
};

export default function CadastroPage() {
    return (
        <div className="flex min-h-dvh flex-1 flex-col bg-[#f2f2f2]">
            <header className="bg-black">
                <div className="flex items-center justify-center px-4 py-5">
                    <Link href="/">
                        <Image
                            className="w-36"
                            src={logo}
                            alt="Caverna do Nerd"
                            priority
                        />
                    </Link>
                </div>
            </header>
            <SignupContent />
        </div>
    );
}
