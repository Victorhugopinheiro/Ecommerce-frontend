"use client";

import { Controller, type Control } from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Field,
    FieldContent,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
    FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import {
    maskCardNumber,
    maskExpiry,
    type CheckoutFormValues,
} from "@/app/checkout/checkout-schema";
import { CheckoutTextField } from "@/app/checkout/_components/text-field";

type PaymentFieldsProps = {
    control: Control<CheckoutFormValues>;
    paymentMethod: CheckoutFormValues["paymentMethod"];
    installmentLabel: string;
    finishDisabled: boolean;
};

export function PaymentFields({
    control,
    paymentMethod,
    installmentLabel,
    finishDisabled,
}: PaymentFieldsProps) {
    return (
        <Card className="ring-0">
            <CardHeader>
                <CardTitle>Pagamento</CardTitle>
                <CardDescription>Todos os pagamentos são seguros e criptografados.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
                <Controller
                    name="paymentMethod"
                    control={control}
                    render={({ field }) => (
                        <FieldSet>
                            <FieldLegend className="sr-only">Forma de pagamento</FieldLegend>
                            <RadioGroup
                                value={field.value}
                                onValueChange={(value) => field.onChange(value)}
                            >
                                <FieldGroup>
                                    <FieldLabel htmlFor="payment-credit-card">
                                        <Field orientation="horizontal">
                                            <RadioGroupItem id="payment-credit-card" value="CREDIT_CARD" />
                                            <FieldContent>
                                                <FieldTitle>Cartão de Crédito</FieldTitle>
                                            </FieldContent>
                                        </Field>
                                    </FieldLabel>
                                    {paymentMethod === "CREDIT_CARD" ? (
                                        <FieldGroup>
                                            <CheckoutTextField
                                                control={control}
                                                name="cardNumber"
                                                id="checkout-card-number"
                                                label="Número do cartão*"
                                                autoComplete="cc-number"
                                                inputMode="numeric"
                                                mask={maskCardNumber}
                                            />
                                            <CheckoutTextField
                                                control={control}
                                                name="cardName"
                                                id="checkout-card-name"
                                                label="Nome impresso no cartão*"
                                                autoComplete="cc-name"
                                            />
                                            <CheckoutTextField
                                                control={control}
                                                name="cardExpiry"
                                                id="checkout-card-expiry"
                                                label="MM/AA*"
                                                autoComplete="cc-exp"
                                                inputMode="numeric"
                                                mask={maskExpiry}
                                            />
                                            <CheckoutTextField
                                                control={control}
                                                name="cardCvv"
                                                id="checkout-card-cvv"
                                                label="CVV*"
                                                autoComplete="cc-csc"
                                                inputMode="numeric"
                                                mask={(value) => value.replace(/\D/g, "").slice(0, 4)}
                                            />
                                            <Field>
                                                <FieldLabel
                                                    htmlFor="checkout-installments"
                                                    className="min-h-14 w-full cursor-text items-center rounded-lg border border-input bg-transparent px-3 py-1.5 font-normal dark:bg-input/30"
                                                >
                                                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                                        <span className="text-xs leading-none text-muted-foreground">
                                                            Parcelas
                                                        </span>
                                                        <Input
                                                            id="checkout-installments"
                                                            readOnly
                                                            value={installmentLabel}
                                                            className="h-6 rounded-none border-0 bg-transparent px-0 py-0 font-normal shadow-none select-text focus-visible:border-transparent focus-visible:ring-0 dark:bg-transparent"
                                                        />
                                                    </span>
                                                </FieldLabel>
                                            </Field>
                                        </FieldGroup>
                                    ) : null}
                                    <FieldLabel htmlFor="payment-pix">
                                        <Field orientation="horizontal">
                                            <RadioGroupItem id="payment-pix" value="PIX" />
                                            <FieldContent>
                                                <FieldTitle>PIX</FieldTitle>
                                            </FieldContent>
                                        </Field>
                                    </FieldLabel>
                                </FieldGroup>
                            </RadioGroup>
                        </FieldSet>
                    )}
                />
                <Button type="submit" size="lg" className="w-full" disabled={finishDisabled}>
                    Finalizar compra
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                    Ao prosseguir, você concorda com os Termos de Serviço.
                </p>
            </CardContent>
        </Card>
    );
}
