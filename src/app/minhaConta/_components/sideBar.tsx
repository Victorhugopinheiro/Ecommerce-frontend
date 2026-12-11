import { Button } from "@/components/ui/button"
import Link from "next/link"


export default function SideBar() {



    const items = [
        {
            label: "Pedidos",
            href: "/minhaConta/orders",
        },
        {
            label: "Perfil",
            href: "/minhaConta/profile",
        },
        {
            label: "Política de Envio",
            href: "/minhaConta/politica-de-envio",
        },
    ]

    return (
        <div className=" flex  w-fit flex-col justify-center items-center">
            {items.map((item) => (
                <Link href={item.href} key={item.label}>
                    <Button variant="ghost" className="w-full cursor-pointer justify-start text-lg font-semibold italic
                     tracking-[0.16em]  outline-none text-slate-600 focus-visible:ring-3 focus-visible:ring-ring/50 hover:text-black ">
                        {item.label}
                    </Button>
                </Link>
            ))}
        </div>
    )
}