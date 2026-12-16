"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    resetPasswordSchema,
    type ResetPasswordFormValues,
} from "@/lib/reset-password";
import { useResetPassword } from "@/hooks/ResetPassword";
import { useAuth } from "@/context/authContext";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const resetPasswordDefaults: ResetPasswordFormValues = {
    password: "",
    confirmPassword: "",
};

const invalidLinkMessage = "Link inválido ou expirado.";

export function ResetPasswordContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token")?.trim() ?? "";
    const { refreshSession, openLogin } = useAuth();
    const resetPassword = useResetPassword();
    const form = useForm<ResetPasswordFormValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: resetPasswordDefaults,
    });

    async function handleValid(values: ResetPasswordFormValues) {
        const result = await resetPassword.mutateAsync({
            token,
            password: values.password,
        });

        if (!result.ok) {
            form.setError("root", { message: result.message });
            return;
        }

        await refreshSession();
        router.push("/");
        openLogin();
    }

    const rootMessage = form.formState.errors.root?.message;

    return (
        <main className="flex flex-1 items-start justify-center px-4 py-10">
            <Card className="w-full max-w-sm text-foreground">
                <CardHeader>
                    <CardTitle className="text-base font-semibold">Redefinir senha</CardTitle>
                    {token ? (
                        <CardDescription className="text-foreground">
                            Informe a nova senha.
                        </CardDescription>
                    ) : null}
                </CardHeader>
                <CardContent>
                    {token ? (
                        <form
                            className="flex flex-col gap-4"
                            noValidate
                            onSubmit={form.handleSubmit(handleValid)}
                        >
                            <FieldGroup className="gap-3">
                                <Controller
                                    name="password"
                                    control={form.control}
                                    render={({ field, fieldState }) => {
                                        const invalid = Boolean(fieldState.error);

                                        return (
                                            <Field data-invalid={invalid || undefined}>
                                                <FieldLabel htmlFor="reset-password">
                                                    Senha
                                                </FieldLabel>
                                                <Input
                                                    id="reset-password"
                                                    name={field.name}
                                                    ref={field.ref}
                                                    type="password"
                                                    autoComplete="new-password"
                                                    placeholder="Mínimo de 8 caracteres"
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
                                <Controller
                                    name="confirmPassword"
                                    control={form.control}
                                    render={({ field, fieldState }) => {
                                        const invalid = Boolean(fieldState.error);

                                        return (
                                            <Field data-invalid={invalid || undefined}>
                                                <FieldLabel htmlFor="reset-password-confirm">
                                                    Confirmar senha
                                                </FieldLabel>
                                                <Input
                                                    id="reset-password-confirm"
                                                    name={field.name}
                                                    ref={field.ref}
                                                    type="password"
                                                    autoComplete="new-password"
                                                    placeholder="Repita a nova senha"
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
                                disabled={resetPassword.isPending}
                            >
                                Redefinir senha
                            </Button>
                        </form>
                    ) : (
                        <p className="text-sm">{invalidLinkMessage}</p>
                    )}
                </CardContent>
            </Card>
        </main>
    );
}
