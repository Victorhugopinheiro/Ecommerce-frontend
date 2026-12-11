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
            <CardHeader>
                <CardTitle className="flex items-center gap-2  font-bold">
                    <User size={20} aria-hidden />
                    Contato
                </CardTitle>
            </CardHeader>
            <CardContent>
                <FieldGroup className="w-11/12">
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
            </CardContent>
        </Card>
    );
}
