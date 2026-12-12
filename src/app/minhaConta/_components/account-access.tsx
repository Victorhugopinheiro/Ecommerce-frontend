"use client";

import { useAuth } from "@/context/authContext";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

type AccountAccessProps = {
    title: string;
    description: string;
    children: React.ReactNode;
};

export function AccountAccess({ title, description, children }: AccountAccessProps) {
    const { status, refreshSession, openLogin } = useAuth();

    if (status === "loading") {
        return (
            <div className="flex-1 px-4 py-8">
                <p className="text-sm text-muted-foreground">Verificando sessão...</p>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="flex-1 px-4 py-8">
                <Empty>
                    <EmptyHeader>
                        <EmptyTitle>Não foi possível verificar a sessão</EmptyTitle>
                        <EmptyDescription>Tente de novo.</EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button type="button" onClick={() => void refreshSession()}>
                            Tentar de novo
                        </Button>
                    </EmptyContent>
                </Empty>
            </div>
        );
    }

    if (status === "guest") {
        return (
            <div className="flex-1 px-4 py-8">
                <Empty>
                    <EmptyHeader>
                        <EmptyTitle>{title}</EmptyTitle>
                        <EmptyDescription>{description}</EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button type="button" onClick={openLogin}>
                            Entrar
                        </Button>
                    </EmptyContent>
                </Empty>
            </div>
        );
    }

    return children;
}
