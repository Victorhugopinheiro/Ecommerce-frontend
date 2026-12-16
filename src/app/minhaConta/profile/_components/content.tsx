"use client";

import { AccountAccess } from "@/app/minhaConta/_components/account-access";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/authContext";
import { AddressSection } from "./address-section";
import { LogoutSection } from "./logout-section";

export function ProfileContent() {
    return (
        <AccountAccess
            title="Entre na sua conta"
            description="Seu perfil aparece aqui depois do login."
        >
            <ProfileDetails />
        </AccountAccess>
    );
}

function ProfileDetails() {
    const { person } = useAuth();

    if (!person) {
        return null;
    }

    return (
        <div className="flex min-w-0 flex-1 flex-col gap-8 px-4 py-8">
            <section className="flex flex-col gap-4">
                <h1 className="text-base font-bold text-foreground">Seus dados</h1>
                <Card>
                    <CardContent>
                        <dl className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <dt className="text-sm text-muted-foreground">Nome</dt>
                                <dd className="text-sm text-foreground">{person.name}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-muted-foreground">E-mail</dt>
                                <dd className="text-sm text-foreground">{person.email}</dd>
                            </div>
                            {person.phone ? (
                                <div>
                                    <dt className="text-sm text-muted-foreground">Telefone</dt>
                                    <dd className="text-sm text-foreground">{person.phone}</dd>
                                </div>
                            ) : null}
                        </dl>
                    </CardContent>
                </Card>
            </section>
            <AddressSection addresses={person.addresses} />
            <LogoutSection />
        </div>
    );
}
