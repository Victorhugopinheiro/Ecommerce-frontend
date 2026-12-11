"use client"

import Link from "next/link"
import { Fragment, useRef, useState } from "react"
import { User } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"

const accountLinks = [
    { label: "Pedidos", href: "/orders" },
    { label: "Perfil", href: "/perfil" },
    { label: "Política de Envio", href: "/politica-de-envio" },
    
] as const

type AccountMenuDialogProps = {
    name?: string | null
    email?: string | null
}

function getGreeting(name?: string | null) {
    const firstName = name?.trim().split(/\s+/)[0]

    if (!firstName) {
        return "Olá"
    }

    return `Olá, ${firstName}`
}

export function AccountMenuDialog({ name, email }: AccountMenuDialogProps) {
    const anchorRef = useRef<HTMLDivElement>(null)
    const [open, setOpen] = useState(false)
    const greeting = getGreeting(name)

    return (
        <div ref={anchorRef} className="relative">
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger
                    aria-label="Abrir conta"
                    className="cursor-pointer text-white [anchor-name:--account-menu]"
                >
                    <User color="white" size={25} />
                </DialogTrigger>
                <DialogContent
                    container={anchorRef}
                    className="fixed! inset-x-0!   top-[anchor(bottom)]! z-50 mt-2 w-auto! max-w-none! translate-none! rounded-none! md:absolute! md:top-full! md:right-0! md:left-auto! md:w-72! md:rounded-xl!"
                >
                    <DialogHeader className="pr-8">
                        <DialogTitle>{greeting}</DialogTitle>
                        {email ? (
                            <DialogDescription>{email}</DialogDescription>
                        ) : (
                            <DialogDescription className="sr-only">Menu da conta</DialogDescription>
                        )}
                    </DialogHeader>
                    <Card size="sm" className="gap-0 py-0">
                        <CardContent className="flex flex-col px-0">
                            {accountLinks.map((link, index) => (
                                <Fragment key={link.href}>
                                    {index > 0 ? <Separator /> : null}
                                    <Link
                                        href={link.href}
                                        onClick={() => setOpen(false)}
                                        className="px-4 py-3 text-sm hover:bg-muted"
                                    >
                                        {link.label}
                                    </Link>
                                </Fragment>
                            ))}
                        </CardContent>
                    </Card>
                </DialogContent>
            </Dialog>
        </div>
    )
}
