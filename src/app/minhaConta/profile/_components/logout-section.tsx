"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { useLogout } from "@/hooks/Logout";

export function LogoutSection() {
    const router = useRouter();
    const logout = useLogout();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    async function handleLogout() {
        setErrorMessage(null);
        const result = await logout.mutateAsync();

        if (!result.ok) {
            setErrorMessage(result.message);
            return;
        }

        router.push("/");
    }

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-base font-bold text-foreground">Sessão</h2>
            <Card>
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        Encerre o acesso neste navegador.
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={logout.isPending}
                        onClick={() => void handleLogout()}
                    >
                        {logout.isPending ? "Saindo..." : "Sair"}
                    </Button>
                </CardContent>
            </Card>
            {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
        </section>
    );
}
