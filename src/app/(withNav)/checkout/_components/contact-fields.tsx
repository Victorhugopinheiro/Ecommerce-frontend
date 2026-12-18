"use client";

import type { Control } from "react-hook-form";
import { User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { maskCpf, maskPhone, type CheckoutFormValues } from "@/app/(withNav)/checkout/checkout-schema";
import { CheckoutTextField } from "@/app/(withNav)/checkout/_components/text-field";

type ContactFieldsProps = {
    control: Control<CheckoutFormValues>;
};

export function ContactFields({ control }: ContactFieldsProps) {
    return (
        <Card className="ring-0">
            <CardHeader className="max-lg:px-0!">
                <div className="w-full lg:ml-auto lg:w-11/12">
                    <CardTitle className="flex items-center gap-2 font-bold">
                        <User size={20} aria-hidden />
                        Contato
                    </CardTitle>
                </div>
            </CardHeader>
            <CardContent className="max-lg:px-0!">
                <FieldGroup className="w-full gap-2 lg:ml-auto lg:w-11/12">
                    <CheckoutTextField
                        control={control}
                        name="email"
                        id="checkout-email"
                        label="E-mail*"
                        type="email"
                        autoComplete="email"
                    />
                    <CheckoutTextField
                        control={control}
                        name="fullName"
                        id="checkout-full-name"
                        label="Nome completo*"
                        autoComplete="name"
                    />
                    <FieldGroup className="grid grid-cols-1 gap-2! sm:grid-cols-2">
                        <CheckoutTextField
                            control={control}
                            name="phone"
                            id="checkout-phone"
                            label="Celular*"
                            autoComplete="tel"
                            inputMode="tel"
                            mask={maskPhone}
                        />
                        <CheckoutTextField
                            control={control}
                            name="cpf"
                            id="checkout-cpf"
                            label="CPF*"
                            inputMode="numeric"
                            mask={maskCpf}
                        />
                    </FieldGroup>
                </FieldGroup>
            </CardContent>
        </Card>
    );
}
