"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, type Control, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { User } from "lucide-react";
import { loginSchema, requestLogin, type LoginFormValues } from "@/lib/login";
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const loginDefaults: LoginFormValues = {
    email: "",
    password: "",
};

export function LoginDialog() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { loginOpen, setLoginOpen, refreshSession } = useAuth();
    const openRef = useRef(loginOpen);
    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: loginDefaults,
    });

    useEffect(() => {
        openRef.current = loginOpen;

        if (!loginOpen) {
            form.reset(loginDefaults);
        }
    }, [form, loginOpen]);

    async function handleValid(values: LoginFormValues) {
        const result = await requestLogin(values.email, values.password);

        if (!result.ok) {
            if (openRef.current) {
                form.setError("root", { message: result.message });
            }
            return;
        }

        if (openRef.current) {
            setLoginOpen(false);
        }

        await Promise.all([
            refreshSession(),
            queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] }),
        ]);
    }

    const rootMessage = form.formState.errors.root?.message;

    return (
        <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
            <DialogContent className="gap-0 bg-transparent p-0 ring-0 sm:max-w-sm">
                <DialogHeader className="sr-only">
                    <DialogTitle>Boas vindas!</DialogTitle>
                    <DialogDescription>
                        Faça seu login ou cadastre-se.
                    </DialogDescription>
                </DialogHeader>
                <Card className="text-foreground">
                    <CardHeader className="pr-12">
                        <CardTitle className="text-base font-semibold lg:text-base">
                            Boas vindas!
                        </CardTitle>
                        <CardDescription className="text-foreground">
                            Faça seu login ou cadastre-se.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            className="flex flex-col gap-4"
                            noValidate
                            onSubmit={form.handleSubmit(handleValid)}
                        >
                            <FieldGroup className="gap-3">
                                <LoginField
                                    control={form.control}
                                    name="email"
                                    id="login-email"
                                    label="E-mail"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="Digite seu e-mail aqui"
                                />
                                <LoginField
                                    control={form.control}
                                    name="password"
                                    id="login-password"
                                    label="Senha"
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="Digite sua senha aqui"
                                />
                            </FieldGroup>
                            {rootMessage ? <FieldError>{rootMessage}</FieldError> : null}
                            <Button
                                type="submit"
                                size="lg"
                                className="h-11 w-full rounded-full"
                                disabled={form.formState.isSubmitting}
                            >
                                ENTRAR
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter className="flex-col gap-1 border-0 bg-transparent">
                        <p className="text-center text-sm">
                            Novo por aqui?{" "}
                            <Button
                                type="button"
                                variant="link"
                                className="h-auto px-0 underline"
                                onClick={() => {
                                    setLoginOpen(false);
                                    router.push("/cadastro");
                                }}
                            >
                                Clique para cadastrar
                            </Button>
                        </p>
                        <Button
                            type="button"
                            variant="link"
                            className="h-auto px-0 underline"
                            onClick={() => {
                                setLoginOpen(false);
                                router.push("/esqueci-senha");
                            }}
                        >
                            Esqueci minha senha
                        </Button>
                    </CardFooter>
                </Card>
            </DialogContent>
        </Dialog>
    );
}

function LoginField({
    control,
    name,
    id,
    label,
    type,
    autoComplete,
    placeholder,
}: {
    control: Control<LoginFormValues>;
    name: FieldPath<LoginFormValues>;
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

export function LoginIconButton() {
    const { openLogin } = useAuth();

    return (
        <button
            type="button"
            aria-label="Entrar"
            className="cursor-pointer text-header"
            onClick={openLogin}
        >
            <User color="black" size={25} />
        </button>
    );
}
