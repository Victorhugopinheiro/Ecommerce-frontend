"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Controller, type Control } from "react-hook-form";
import {
  CalendarIcon,
  CircleHelpIcon,
  CreditCardIcon,
  LockIcon,
  UserIcon,
} from "lucide-react";
import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { formatCartPrice } from "@/components/cart/cart-display";
import {
  EloFlatRoundedIcon,
  MastercardFlatRoundedIcon,
  VisaFlatRoundedIcon,
} from "react-svg-credit-card-payment-icons";
import type { CardInstallment } from "@/hooks/CardInstallments";
import {
  maskCardNumber,
  maskExpiry,
  type CheckoutFormValues,
  type PaymentMethod,
} from "@/app/(withNav)/checkout/checkout-schema";

type PaymentFieldsProps = {
  control: Control<CheckoutFormValues>;
  paymentMethod: CheckoutFormValues["paymentMethod"];
  currency: string;
  installments: CardInstallment[];
  selectedCount: number | null;
  installmentsPending: boolean;
  installmentsError?: string;
  onInstallmentChange: (count: number) => void;
  cashLabel: string;
  finishDisabled: boolean;
  submitting: boolean;
};

const paymentOptions = [
  { value: "CREDIT_CARD", label: "Cartão de Crédito" },
  { value: "PIX", label: "PIX" },
  { value: "BOLETO", label: "Boleto" },
] as const satisfies ReadonlyArray<{ value: PaymentMethod; label: string }>;

export function PaymentFields({
  control,
  paymentMethod,
  currency,
  installments,
  selectedCount,
  installmentsPending,
  installmentsError,
  onInstallmentChange,
  cashLabel,
  finishDisabled,
  submitting,
}: PaymentFieldsProps) {
  const [saveForLater, setSaveForLater] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <Card className="ring-0">
        <CardHeader className="max-lg:px-0!">
          <div className="flex w-full flex-col gap-1 lg:ml-auto lg:w-11/12">
            <CardTitle className="flex items-center gap-2">
              <CreditCardIcon className="size-4" aria-hidden />
              Pagamento
            </CardTitle>
            <CardDescription>
              Todos os pagamentos são seguros e criptografados.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="max-lg:px-0!">
          <Controller
            name="paymentMethod"
            control={control}
            render={({ field }) => (
              <FieldSet className="w-full lg:ml-auto lg:w-11/12">
                <FieldLegend className="sr-only">
                  Forma de pagamento
                </FieldLegend>
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="gap-3"
                >
                  {paymentOptions.map((option) => {
                    const selected = paymentMethod === option.value;
                    const id = `payment-${option.value.toLowerCase()}`;

                    return (
                      <div
                        key={option.value}
                        className={cn(
                          "overflow-hidden rounded-lg border bg-white",
                          selected ? "border-blue-600" : "border-neutral-200"
                        )}
                      >
                        <label
                          htmlFor={id}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 px-4 py-3.5",
                            selected && "bg-blue-50"
                          )}
                        >
                          <RadioGroupItem
                            id={id}
                            value={option.value}
                            className="border-neutral-300 data-checked:border-blue-600 data-checked:bg-blue-600"
                          />
                          <span className="text-sm font-medium whitespace-nowrap">
                            {option.label}
                          </span>
                          <span className="ml-auto flex shrink-0 items-center gap-1">
                            <PaymentMarks method={option.value} />
                          </span>
                        </label>
                        {selected ? (
                          <div className="bg-neutral-100 px-4 py-4">
                            {option.value === "CREDIT_CARD" ? (
                              <CardPaymentBody
                                control={control}
                                currency={currency}
                                installments={installments}
                                selectedCount={selectedCount}
                                installmentsPending={installmentsPending}
                                installmentsError={installmentsError}
                                onInstallmentChange={onInstallmentChange}
                                finishDisabled={finishDisabled}
                                submitting={submitting}
                                saveForLater={saveForLater}
                                onSaveForLaterChange={setSaveForLater}
                              />
                            ) : (
                              <OfflinePaymentBody
                                method={option.value}
                                cashLabel={cashLabel}
                                finishDisabled={finishDisabled}
                                submitting={submitting}
                              />
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </RadioGroup>
              </FieldSet>
            )}
          />
        </CardContent>
      </Card>
      <p className="text-center text-sm text-muted-foreground">
        Ao prosseguir, você concorda com os Termos de Serviço.
      </p>
    </div>
  );
}

function CardPaymentBody({
  control,
  currency,
  installments,
  selectedCount,
  installmentsPending,
  installmentsError,
  onInstallmentChange,
  finishDisabled,
  submitting,
  saveForLater,
  onSaveForLaterChange,
}: {
  control: Control<CheckoutFormValues>;
  currency: string;
  installments: CardInstallment[];
  selectedCount: number | null;
  installmentsPending: boolean;
  installmentsError?: string;
  onInstallmentChange: (count: number) => void;
  finishDisabled: boolean;
  submitting: boolean;
  saveForLater: boolean;
  onSaveForLaterChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <CardTextInput
        control={control}
        name="cardNumber"
        id="checkout-card-number"
        label="Número do cartão"
        autoComplete="cc-number"
        inputMode="numeric"
        mask={maskCardNumber}
        icon={CreditCardIcon}
      />
      <CardTextInput
        control={control}
        name="cardName"
        id="checkout-card-name"
        label="Nome impresso no cartão"
        autoComplete="cc-name"
        icon={UserIcon}
      />
      <div className="grid grid-cols-2 gap-3">
        <CardTextInput
          control={control}
          name="cardExpiry"
          id="checkout-card-expiry"
          label="MM/AA"
          autoComplete="cc-exp"
          inputMode="numeric"
          mask={maskExpiry}
          icon={CalendarIcon}
        />
        <CardTextInput
          control={control}
          name="cardCvv"
          id="checkout-card-cvv"
          label="CVV"
          autoComplete="cc-csc"
          inputMode="numeric"
          mask={(value) => value.replace(/\D/g, "").slice(0, 4)}
          icon={LockIcon}
          trailing={
            <button
              type="button"
              className="text-neutral-400"
              aria-label="3 ou 4 dígitos no verso do cartão"
              title="3 ou 4 dígitos no verso do cartão"
            >
              <CircleHelpIcon className="size-4" />
            </button>
          }
        />
      </div>
      <InstallmentSelect
        currency={currency}
        installments={installments}
        selectedCount={selectedCount}
        pending={installmentsPending}
        error={installmentsError}
        onChange={onInstallmentChange}
      />
      <FinishPurchaseButton disabled={finishDisabled} submitting={submitting} />
      <label className="flex items-start gap-2 text-sm text-neutral-700">
        <input
          type="checkbox"
          checked={saveForLater}
          onChange={(event) => onSaveForLaterChange(event.target.checked)}
          className="mt-0.5 size-4 accent-blue-600"
        />
        <span>
          Salvar minhas informações com segurança para compras futuras.
        </span>
      </label>
    </div>
  );
}

function InstallmentSelect({
  currency,
  installments,
  selectedCount,
  pending,
  error,
  onChange,
}: {
  currency: string;
  installments: CardInstallment[];
  selectedCount: number | null;
  pending: boolean;
  error?: string;
  onChange: (count: number) => void;
}) {
  const items = installments.map((option) => ({
    value: String(option.count),
    label: `${option.count}x de ${formatCartPrice(currency, option.installmentValue)}`,
  }));

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor="checkout-installments">Parcelas</FieldLabel>
      <Select
        items={items}
        value={selectedCount == null ? null : String(selectedCount)}
        onValueChange={(value) => {
          if (value != null) onChange(Number(value));
        }}
        disabled={pending || Boolean(error) || items.length === 0}
      >
        <SelectTrigger
          id="checkout-installments"
          className="h-11 w-full bg-background"
          aria-invalid={Boolean(error) || undefined}
        >
          <SelectValue placeholder={pending ? "Calculando parcelas." : "Informe o CEP e o frete para ver as parcelas."} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  );
}

function OfflinePaymentBody({
  method,
  cashLabel,
  finishDisabled,
  submitting,
}: {
  method: "PIX" | "BOLETO";
  cashLabel: string;
  finishDisabled: boolean;
  submitting: boolean;
}) {
  const intro =
    method === "PIX"
      ? 'Clique em "Finalizar Compra" para gerar o PIX.'
      : 'Clique em "Finalizar Compra" para gerar o seu boleto.';
  const heading =
    method === "PIX"
      ? "Informações sobre o pagamento via PIX:"
      : "Informações sobre o pagamento via boleto:";
  const deadline =
    method === "PIX"
      ? "Prazo de até 30 minutos para compensar."
      : "Prazo de até 2 dias úteis para compensar.";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 text-sm text-neutral-800">
        <p>{intro}</p>
        <div className="flex flex-col gap-2">
          <p className="font-semibold">{heading}</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Valor à vista <strong>{cashLabel}</strong>;
            </li>
            <li>
              Não pode ser parcelado! Use cartão de crédito para parcelar sua
              compra;
            </li>
            <li>{deadline}</li>
          </ul>
        </div>
      </div>
      <FinishPurchaseButton disabled={finishDisabled} submitting={submitting} />
    </div>
  );
}

function FinishPurchaseButton({
  disabled,
  submitting,
}: {
  disabled: boolean;
  submitting: boolean;
}) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={disabled}
      aria-busy={submitting || undefined}
      className="h-12 w-full rounded-md bg-blue-600 text-base font-semibold text-white hover:bg-blue-700"
    >
      {submitting ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <LockIcon data-icon="inline-start" />
      )}
      {submitting ? "Processando..." : "Finalizar compra"}
    </Button>
  );
}

function CardTextInput({
  control,
  name,
  id,
  label,
  icon: Icon,
  autoComplete,
  inputMode,
  mask,
  trailing,
}: {
  control: Control<CheckoutFormValues>;
  name: "cardNumber" | "cardName" | "cardExpiry" | "cardCvv";
  id: string;
  label: string;
  icon: typeof CreditCardIcon;
  autoComplete?: string;
  inputMode?: ComponentProps<"input">["inputMode"];
  mask?: (value: string) => string;
  trailing?: ReactNode;
}) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const message = fieldState.error?.message;
        const invalid = Boolean(message);

        return (
          <div className="flex flex-col gap-1">
            <div className="relative">
              <Icon
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400"
                aria-hidden
              />
              <label htmlFor={id} className="sr-only">
                {label}
              </label>
              <Input
                id={id}
                name={field.name}
                ref={field.ref}
                autoComplete={autoComplete}
                inputMode={inputMode}
                placeholder={label}
                value={String(field.value ?? "")}
                onBlur={field.onBlur}
                onValueChange={(value) =>
                  field.onChange(mask ? mask(value) : value)
                }
                aria-invalid={invalid || undefined}
                className={cn(
                  "h-11 bg-white shadow-none placeholder:text-neutral-400",
                  trailing ? "pr-10 pl-10" : "pl-10",
                  invalid ? "border-destructive" : "border-neutral-200"
                )}
              />
              {trailing ? (
                <div className="absolute top-1/2 right-3 -translate-y-1/2">
                  {trailing}
                </div>
              ) : null}
            </div>
            {message ? (
              <p className="text-xs text-destructive">{message}</p>
            ) : null}
          </div>
        );
      }}
    />
  );
}

function PaymentMarks({ method }: { method: PaymentMethod }) {
  if (method === "PIX") return <PixMark />;
  if (method === "BOLETO") return <BoletoMark />;

  return (
    <span className="flex items-center gap-1">
      <VisaFlatRoundedIcon width={44} height={28} aria-hidden />
      <MastercardFlatRoundedIcon width={44} height={28} aria-hidden />
      <EloFlatRoundedIcon width={44} height={28} aria-hidden />
      <span className="text-[11px] whitespace-nowrap text-neutral-400">E mais ...</span>
    </span>
  );
}

function PixMark() {
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded border border-neutral-200 bg-white px-1.5">
      <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
        <path
          fill="#32bcad"
          d="M11.4 11.1 9.2 8.9a.4.4 0 0 0-.5 0L6.5 11.1a1.6 1.6 0 0 1-1.2.5H4.8l2.7 2.7a1.7 1.7 0 0 0 2.4 0l2.7-2.7h-.6a1.6 1.6 0 0 1-1.1-.5zM6.5 4.9 8.7 7.1a.4.4 0 0 0 .5 0l2.2-2.2a1.6 1.6 0 0 1 1.1-.5h.6L10.4 1.7a1.7 1.7 0 0 0-2.4 0L5.3 4.4h.5c.4 0 .8.2 1.1.5z"
        />
        <path
          fill="#32bcad"
          d="M13.8 6.2 12.3 4.7h-.7c-.3 0-.5.1-.7.3L8.7 7.2a1.1 1.1 0 0 1-1.5 0L5 5c-.2-.2-.4-.3-.7-.3h-.8L2 6.2a1.7 1.7 0 0 0 0 2.4l1.5 1.5h.8c.3 0 .5-.1.7-.3l2.2-2.2a1.1 1.1 0 0 1 1.5 0l2.2 2.2c.2.2.4.3.7.3h.7l1.5-1.5a1.7 1.7 0 0 0 0-2.4z"
        />
      </svg>
      <span className="text-[10px] font-semibold text-[#32bcad]">pix</span>
    </span>
  );
}

function BoletoMark() {
  return (
    <span className="inline-flex h-7 flex-col items-center justify-center rounded border border-neutral-200 bg-white px-1">
      <svg
        viewBox="0 0 28 12"
        className="h-2.5 w-7 text-neutral-700"
        aria-hidden
      >
        <path
          fill="currentColor"
          d="M0 0h1.2v12H0zm2 0h.5v12H2zm1.3 0h1.3v12H3.3zm2 0h.5v12h-.5zm1.2 0h.9v12h-.9zm1.6 0h.5v12H8.1zm1.2 0h1.4v12H9.3zm2.1 0h.5v12h-.5zm1.3 0h.8v12h-.8zm1.5 0h1.2v12h-1.2zm1.9 0h.5v12H16zm1.2 0H19v12h-1.8zm2.4 0h.7v12h-.7zm1.4 0h1.1v12H21zm1.8 0H24v12h-1.2zm1.8 0h.6v12h-.6zm1.3 0H28v12h-1.1z"
        />
      </svg>
      <span className="text-[7px] leading-none text-neutral-500">Boleto</span>
    </span>
  );
}
