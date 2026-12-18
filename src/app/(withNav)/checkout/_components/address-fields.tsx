"use client";

import type { Control } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { maskCep, type CheckoutFormValues } from "@/app/(withNav)/checkout/checkout-schema";
import { CheckoutTextField } from "@/app/(withNav)/checkout/_components/text-field";
import { Truck } from "lucide-react";

type AddressFieldsProps = {
    control: Control<CheckoutFormValues>;
    cityState?: string;
    cepError?: string;
    cepConfirmed?: boolean;
    cepLoading?: boolean;
};

export function AddressFields({
    control,
    cityState,
    cepError,
    cepConfirmed = false,
    cepLoading = false,
}: AddressFieldsProps) {
    return (
        <Card className="ring-0">
            <CardHeader className="max-lg:px-0!">
                <div className="w-full lg:ml-auto lg:w-11/12">
                    <CardTitle className="flex items-center gap-2 text-lg font-bold">
                        <Truck size={20} aria-hidden />
                        Entrega
                    </CardTitle>
                </div>
            </CardHeader>
            <CardContent className="max-lg:px-0!">
                <FieldGroup className="w-full gap-2 lg:ml-auto lg:w-11/12">
                    <FieldGroup className="gap-2! sm:flex-row sm:items-start">
                        <CheckoutTextField
                            control={control}
                            name="zipCode"
                            id="checkout-cep"
                            label="CEP*"
                            autoComplete="postal-code"
                            inputMode="numeric"
                            mask={maskCep}
                            externalError={cepError}
                            confirmed={cepConfirmed}
                            loading={cepLoading}
                            className="sm:w-56 sm:shrink-0"
                        />
                        {cityState ? (
                            <p className="flex min-h-13 items-center text-sm text-foreground">{cityState}</p>
                        ) : null}
                    </FieldGroup>
                    <FieldGroup className="grid grid-cols-1 gap-2! sm:grid-cols-[minmax(0,2fr)_minmax(8.5rem,1fr)]">
                        <CheckoutTextField
                            control={control}
                            name="street"
                            id="checkout-street"
                            label="Endereço*"
                            autoComplete="address-line1"
                        />
                        <CheckoutTextField
                            control={control}
                            name="number"
                            id="checkout-number"
                            label="Número*"
                        />
                    </FieldGroup>
                    <FieldGroup className="grid grid-cols-1 gap-2! sm:grid-cols-[minmax(0,2fr)_minmax(8.5rem,1fr)]">
                        <CheckoutTextField
                            control={control}
                            name="neighborhood"
                            id="checkout-neighborhood"
                            label="Bairro*"
                        />
                        <CheckoutTextField
                            control={control}
                            name="complement"
                            id="checkout-complement"
                            label="Complemento"
                            autoComplete="address-line2"
                        />
                    </FieldGroup>
                </FieldGroup>
            </CardContent>
        </Card>
    );
}
