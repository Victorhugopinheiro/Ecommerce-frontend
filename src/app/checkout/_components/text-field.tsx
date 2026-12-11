"use client";

import type { ReactNode } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { CheckIcon } from "lucide-react";
import { cn } from "cn";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type CheckoutTextFieldProps<T extends FieldValues> = {
    control: Control<T>;
    name: FieldPath<T>;
    id: string;
    label: string;
    type?: string;
    autoComplete?: string;
    inputMode?: React.ComponentProps<"input">["inputMode"];
    mask?: (value: string) => string;
    hint?: ReactNode;
    externalError?: string;
    confirmed?: boolean;
    className?: string;
};

export function CheckoutTextField<T extends FieldValues>({
    control,
    name,
    id,
    label,
    type = "text",
    autoComplete,
    inputMode,
    mask,
    hint,
    externalError,
    confirmed = false,
    className,
}: CheckoutTextFieldProps<T>) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                const message = fieldState.error?.message ?? externalError;
                const invalid = Boolean(message);
                const showCheck =
                    !invalid &&
                    String(field.value ?? "").trim().length > 0 &&
                    (fieldState.isTouched || confirmed);

                return (
                    <Field className={className} data-invalid={invalid || undefined}>
                        <FieldLabel
                            htmlFor={id}
                            className={cn(
                                "min-h-14 w-full cursor-text items-center gap-2 rounded-lg border bg-transparent px-3 py-1.5 font-normal transition-colors",
                                invalid
                                    ? "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40"
                                    : "border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
                            )}
                        >
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="text-sm leading-none text-muted-foreground">{label}</span>
                                <Input
                                    id={id}
                                    name={field.name}
                                    ref={field.ref}
                                    type={type}
                                    autoComplete={autoComplete}
                                    inputMode={inputMode}
                                    value={String(field.value ?? "")}
                                    onBlur={field.onBlur}
                                    onValueChange={(value) => field.onChange(mask ? mask(value) : value)}
                                    aria-invalid={invalid || undefined}
                                    className="h-6 rounded-none border-0 bg-transparent px-0 py-0 font-normal shadow-none select-text focus-visible:border-transparent focus-visible:ring-0 aria-invalid:border-0 aria-invalid:ring-0 dark:bg-transparent dark:aria-invalid:border-0 dark:aria-invalid:ring-0"
                                />
                            </span>
                            {showCheck ? <CheckIcon className="size-4 shrink-0 text-promo" aria-hidden /> : null}
                        </FieldLabel>
                        {hint ? <FieldDescription>{hint}</FieldDescription> : null}
                        {message ? <FieldError>{message}</FieldError> : null}
                    </Field>
                );
            }}
        />
    );
}
