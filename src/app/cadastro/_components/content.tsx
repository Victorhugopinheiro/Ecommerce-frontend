"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, type Control, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { registerSchema, requestRegister, type RegisterFormValues } from "@/lib/register";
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

const registerDefaults: RegisterFormValues = {
    username: "",
    email: "",
    password: "",
};

export function SignupContent() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { refreshSession, openLogin } = useAuth();
    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: registerDefaults,
    });

    async function handleValid(values: RegisterFormValues) {
        const result = await requestRegister(values.username, values.email, values.password);

        if (!result.ok) {
            form.setError("root", { message: result.message });
            return;
        }

        await Promise.all([
            refreshSession(),
            queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] }),
        ]);
        router.push("/");
    }

    const rootMessage = form.formState.errors.root?.message;

    return (
        <main className="flex flex-1 items-start justify-center px-4 py-10">
            <Card className="w-full max-w-sm text-foreground">
                <CardHeader>
                    <CardTitle className="text-base font-semibold">Crie sua conta</CardTitle>
                    <CardDescription className="text-foreground">
                        Informe nome, e-mail e senha.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        className="flex flex-col gap-4"
                        noValidate
                        onSubmit={form.handleSubmit(handleValid)}
                    >
                        <FieldGroup className="gap-3">
                            <SignupField
                                control={form.control}
                                name="username"
                                id="signup-username"
                                label="Nome de usuário"
                                type="text"
                                autoComplete="username"
                                placeholder="Como quer ser chamado"
                            />
                            <SignupField
                                control={form.control}
                                name="email"
                                id="signup-email"
                                label="E-mail"
                                type="email"
                                autoComplete="email"
                                placeholder="Digite seu e-mail aqui"
                            />
                            <SignupField
                                control={form.control}
                                name="password"
                                id="signup-password"
                                label="Senha"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Mínimo de 8 caracteres"
                            />
                        </FieldGroup>
                        {rootMessage ? <FieldError>{rootMessage}</FieldError> : null}
                        <Button
                            type="submit"
                            size="lg"
                            className="h-11 w-full rounded-full"
                            disabled={form.formState.isSubmitting}
                        >
                            Cadastrar
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="border-0 bg-transparent">
                    <p className="w-full text-center text-sm">
                        Já tem conta?{" "}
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

function SignupField({
    control,
    name,
    id,
    label,
    type,
    autoComplete,
    placeholder,
}: {
    control: Control<RegisterFormValues>;
    name: FieldPath<RegisterFormValues>;
    id: string;
    label: string;
    type: string;
    autoComplete: string;
    placeholder: string;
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
                            type={type}
                            autoComplete={autoComplete}
                            placeholder={placeholder}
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
    );
}
