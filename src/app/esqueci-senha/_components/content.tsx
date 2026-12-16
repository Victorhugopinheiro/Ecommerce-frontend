"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    forgotPasswordSchema,
    type ForgotPasswordFormValues,
} from "@/lib/forgot-password";
import { useForgotPassword } from "@/hooks/ForgotPassword";
import { useAuth } from "@/context/authContext";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const forgotPasswordDefaults: ForgotPasswordFormValues = {
    email: "",
};

export function ForgotPasswordContent() {
    const { openLogin } = useAuth();
    const forgotPassword = useForgotPassword();
    const [sentMessage, setSentMessage] = useState<string | null>(null);
    const form = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: forgotPasswordDefaults,
    });

    async function handleValid(values: ForgotPasswordFormValues) {
        const result = await forgotPassword.mutateAsync(values.email);

        if (!result.ok) {
            form.setError("root", { message: result.message });
            return;
        }

        setSentMessage(result.message);
    }

    const rootMessage = form.formState.errors.root?.message;

    return (
        <main className="flex flex-1 items-start justify-center px-4 py-10">
            <Card className="w-full max-w-sm text-foreground">
                <CardHeader>
                    <CardTitle className="text-base font-semibold">Esqueci minha senha</CardTitle>
                    <CardDescription className="text-foreground">
                        Informe o e-mail da conta.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {sentMessage ? (
                        <p className="text-sm">{sentMessage}</p>
                    ) : (
                        <form
                            className="flex flex-col gap-4"
                            noValidate
                            onSubmit={form.handleSubmit(handleValid)}
                        >
                            <FieldGroup className="gap-3">
                                <Controller
                                    name="email"
                                    control={form.control}
                                    render={({ field, fieldState }) => {
                                        const invalid = Boolean(fieldState.error);

                                        return (
                                            <Field data-invalid={invalid || undefined}>
                                                <FieldLabel htmlFor="forgot-password-email">
                                                    E-mail
                                                </FieldLabel>
                                                <Input
                                                    id="forgot-password-email"
                                                    name={field.name}
                                                    ref={field.ref}
                                                    type="email"
                                                    autoComplete="email"
                                                    placeholder="Digite seu e-mail aqui"
                                                    value={field.value}
                                                    onBlur={field.onBlur}
                                                    onValueChange={field.onChange}
                                                    aria-invalid={invalid || undefined}
                                                />
                                                {fieldState.error?.message ? (
                                                    <FieldError>{fieldState.error.message}</FieldError>
                                                ) : null}
                                            </Field>
                                        );
                                    }}
                                />
                            </FieldGroup>
                            {rootMessage ? <FieldError>{rootMessage}</FieldError> : null}
                            <Button
                                type="submit"
                                size="lg"
                                className="h-11 w-full rounded-full"
                                disabled={forgotPassword.isPending}
                            >
                                Enviar link
                            </Button>
                        </form>
                    )}
                </CardContent>
                <CardFooter className="border-0 bg-transparent">
                    <p className="w-full text-center text-sm">
                        Lembrou a senha?{" "}
                        <Button
                            type="button"
                            variant="link"
                            className="h-auto px-0 underline"
                            onClick={openLogin}
                        >
                            Entrar
                        </Button>
                    </p>
                </CardFooter>
            </Card>
        </main>
    );
}
