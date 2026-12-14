"use client";

import type { ReactNode } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { CheckIcon, Loader2Icon } from "lucide-react";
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
    loading?: boolean;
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
    loading = false,
    className,
}: CheckoutTextFieldProps<T>) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                const message = fieldState.error?.message ?? externalError;
                const invalid = Boolean(message);
                const hasValue = String(field.value ?? "").trim().length > 0;
                const showCheck = !loading && !invalid && hasValue && (fieldState.isTouched || confirmed);

                return (
                    <Field className={className} data-invalid={invalid || undefined} aria-busy={loading || undefined}>
                        <FieldLabel
                            htmlFor={id}
                            data-filled={hasValue ? "true" : undefined}
                            className={cn(
                                "relative min-h-13 w-full cursor-text items-center gap-2 rounded-md border bg-transparent px-3 font-normal transition-colors",
                                invalid
                                    ? "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40"
                                    : "border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
                            )}
                        >
                            <span
                                className={cn(
                                    "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm leading-none text-muted-foreground transition-all",
                                    "group-focus-within/field-label:top-2 group-focus-within/field-label:translate-y-0 group-focus-within/field-label:text-xs",
                                    "group-data-[filled=true]/field-label:top-2 group-data-[filled=true]/field-label:translate-y-0 group-data-[filled=true]/field-label:text-xs",
                                )}
                            >
                                {label}
                            </span>
                            <span className="flex min-w-0 flex-1 items-center">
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
                                    className="h-7 w-full translate-y-0 rounded-none border-0 bg-transparent px-0 py-0 text-base leading-6 font-normal shadow-none select-text group-focus-within/field-label:translate-y-2 group-data-[filled=true]/field-label:translate-y-2 focus-visible:border-transparent focus-visible:ring-0 aria-invalid:border-0 aria-invalid:ring-0 md:text-base dark:bg-transparent dark:aria-invalid:border-0 dark:aria-invalid:ring-0"
                                />
                            </span>
                            {loading ? (
                                <Loader2Icon className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden />
                            ) : showCheck ? (
                                <CheckIcon className="size-4 shrink-0 text-promo" aria-hidden />
                            ) : null}
                        </FieldLabel>
                        {hint ? <FieldDescription>{hint}</FieldDescription> : null}
                        {message ? <FieldError>{message}</FieldError> : null}
                    </Field>
                );
            }}
        />
    );
}
