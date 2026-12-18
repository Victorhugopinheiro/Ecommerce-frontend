"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
    FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatCartPrice } from "@/components/cart/cart-display";
import type { ShippingOption } from "@/hooks/ValidateCep";

type ShippingOptionsProps = {
    currency: string;
    options: ShippingOption[];
    value: string;
    pending: boolean;
    cepReady: boolean;
    cepFailed: boolean;
    empty: boolean;
    error?: string;
    onChange: (serviceId: string) => void;
};

export function ShippingOptions({
    currency,
    options,
    value,
    pending,
    cepReady,
    cepFailed,
    empty,
    error,
    onChange,
}: ShippingOptionsProps) {
    const message = pending
        ? "Calculando o frete."
        : !cepReady
          ? "Informe o CEP para calcular o frete."
          : cepFailed
            ? "Informe um CEP válido para calcular o frete."
            : empty
              ? "Não há frete disponível para este CEP."
              : undefined;

    return (
        <Card className="ring-0">
            <CardHeader className="max-lg:px-0!">
                <div className="w-full lg:ml-auto lg:w-11/12">
                    <CardTitle>Método de envio</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="max-lg:px-0!">
                <FieldSet className="w-full lg:ml-auto lg:w-11/12">
                    <FieldLegend variant="label">Escolha o seu método de entrega abaixo</FieldLegend>
                    {message ? <FieldDescription className="bg-slate-100 py-4 px-2 rounded-lg">{message}</FieldDescription> : null}
                    {options.length > 0 ? (
                        <RadioGroup
                            value={value}
                            onValueChange={onChange}
                            aria-invalid={Boolean(error) || undefined}
                        >
                            <FieldGroup>
                                {options.map((option) => {
                                    const id = `shipping-${option.serviceId}`;
                                    const deadline = `tempo estimado de ${option.deadline} dias`;
                                    const detail = option.carrier ? `${option.carrier} · ${deadline}` : deadline;

                                    return (
                                        <FieldLabel key={option.serviceId} htmlFor={id}>
                                            <Field orientation="horizontal">
                                                <RadioGroupItem id={id} value={option.serviceId} />
                                                <FieldContent>
                                                    <FieldTitle>{option.serviceName || "Frete"}</FieldTitle>
                                                    <FieldDescription>{detail}</FieldDescription>
                                                </FieldContent>
                                                <p className="shrink-0 font-medium">
                                                    {formatCartPrice(currency, option.price)}
                                                </p>
                                            </Field>
                                        </FieldLabel>
                                    );
                                })}
                            </FieldGroup>
                        </RadioGroup>
                    ) : null}
                    {error ? <FieldError>{error}</FieldError> : null}
                </FieldSet>
            </CardContent>
        </Card>
    );
}
