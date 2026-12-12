"use client";

import { useState } from "react";
import { Controller, useForm, type Control, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAddAddress, useChangePrimaryAddress } from "@/hooks/account-address";
import type { SessionAddress } from "@/lib/session";
import {
    ADDRESS_LIMIT,
    addressFormDefaults,
    addressFormSchema,
    type AddressFormValues,
} from "./address-schema";

export function AddressSection({ addresses }: { addresses: SessionAddress[] }) {
    const addAddress = useAddAddress();
    const changePrimary = useChangePrimaryAddress();
    const form = useForm<AddressFormValues>({
        resolver: zodResolver(addressFormSchema),
        defaultValues: addressFormDefaults,
    });
    const [changeError, setChangeError] = useState<string | null>(null);
    const isBusy = addAddress.isPending || changePrimary.isPending;
    const reachedLimit = addresses.length >= ADDRESS_LIMIT;
    const ordered = [...addresses].sort((left, right) => Number(right.isPrimary) - Number(left.isPrimary));
    const rootMessage = form.formState.errors.root?.message;

    async function handleValid(values: AddressFormValues) {
        setChangeError(null);
        form.clearErrors("root");
        const result = await addAddress.mutateAsync(values);

        if (result.status === "error") {
            form.setError("root", { message: result.message });
            return;
        }

        if (result.status === "success") {
            form.reset(addressFormDefaults);
        }
    }

    async function handleMakePrimary(addressId: string) {
        setChangeError(null);
        const result = await changePrimary.mutateAsync(addressId);

        if (result.status === "error") {
            setChangeError(result.message);
        }
    }

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-base font-bold text-foreground">Endereços</h2>
            {changeError ? <FieldError>{changeError}</FieldError> : null}
            {ordered.length > 0 ? (
                <div className="flex flex-col gap-3">
                    {ordered.map((address) => (
                        <Card key={address.id}>
                            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex flex-col gap-1 text-sm">
                                    <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                                        {address.street}, {address.number}
                                        {address.isPrimary ? <Badge variant="secondary">Principal</Badge> : null}
                                    </p>
                                    <p className="text-muted-foreground">{address.city} / {address.state}</p>
                                    <p className="text-muted-foreground">CEP {address.zipCode}</p>
                                    <p className="text-muted-foreground">{address.phone}</p>
                                </div>
                                {address.isPrimary ? null : (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={isBusy}
                                        onClick={() => void handleMakePrimary(address.id)}
                                    >
                                        {changePrimary.isPending && changePrimary.variables === address.id
                                            ? "Trocando..."
                                            : "Tornar principal"}
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : null}
            {reachedLimit ? (
                <p className="text-sm text-muted-foreground">Limite de 4 endereços atingido.</p>
            ) : (
                <Card>
                    <CardContent>
                        <form
                            className="flex flex-col gap-4"
                            noValidate
                            onSubmit={form.handleSubmit(handleValid)}
                        >
                            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <AddressField control={form.control} name="street" id="profile-street" label="Rua" autoComplete="address-line1" disabled={isBusy} />
                                <AddressField control={form.control} name="number" id="profile-number" label="Número" disabled={isBusy} />
                                <AddressField control={form.control} name="city" id="profile-city" label="Cidade" autoComplete="address-level2" disabled={isBusy} />
                                <AddressField control={form.control} name="state" id="profile-state" label="Estado" autoComplete="address-level1" disabled={isBusy} />
                                <AddressField control={form.control} name="zipCode" id="profile-zip" label="CEP" autoComplete="postal-code" inputMode="numeric" disabled={isBusy} />
                                <AddressField control={form.control} name="phone" id="profile-address-phone" label="Telefone do endereço" autoComplete="tel" disabled={isBusy} />
                            </FieldGroup>
                            {rootMessage ? <FieldError>{rootMessage}</FieldError> : null}
                            <Button type="submit" disabled={isBusy}>
                                {addAddress.isPending ? "Incluindo..." : "Incluir endereço"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}
        </section>
    );
}

function AddressField({
    control,
    name,
    id,
    label,
    autoComplete,
    inputMode,
    disabled = false,
}: {
    control: Control<AddressFormValues>;
    name: FieldPath<AddressFormValues>;
    id: string;
    label: string;
    autoComplete?: string;
    inputMode?: React.ComponentProps<"input">["inputMode"];
    disabled?: boolean;
}) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                const invalid = Boolean(fieldState.error);

                return (
                    <Field data-invalid={invalid || undefined}>
                        <FieldLabel htmlFor={id}>{label}</FieldLabel>
                        <Input
                            id={id}
                            name={field.name}
                            ref={field.ref}
                            autoComplete={autoComplete}
                            inputMode={inputMode}
                            value={field.value}
                            onBlur={field.onBlur}
                            onValueChange={field.onChange}
                            aria-invalid={invalid || undefined}
                            disabled={disabled}
                        />
                        {fieldState.error?.message ? (
                            <FieldError>{fieldState.error.message}</FieldError>
                        ) : null}
                    </Field>
                );
            }}
        />
    );
}
