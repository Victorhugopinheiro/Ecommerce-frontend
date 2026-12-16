"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

const items = [
    {
        label: "Pedidos",
        href: "/minhaConta/orders",
    },
    {
        label: "Perfil",
        href: "/minhaConta/profile",
    },
] as const;

function isCurrentPage(pathname: string, href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SideBar() {
    const pathname = usePathname();

    return (
        <nav aria-label="Conta" className="flex w-fit shrink-0 flex-col items-start pt-8">
            {items.map((item) => {
                const isActive = isCurrentPage(pathname, item.href);

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                    >
                        <Button
                            variant="ghost"
                            className={cn(
                                "w-full cursor-pointer justify-start text-lg font-semibold italic tracking-[0.16em] text-slate-600 outline-none hover:text-black focus-visible:ring-3 focus-visible:ring-ring/50",
                                isActive && "text-black underline underline-offset-4",
                            )}
                        >
                            {item.label}
                        </Button>
                    </Link>
                );
            })}
        </nav>
    );
}
