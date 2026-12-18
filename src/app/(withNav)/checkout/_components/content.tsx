"use client";

import {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2Icon,
  LockIcon,
  MessageCircleIcon,
  ShoppingCartIcon,
} from "lucide-react";
import { toast } from "react-toastify";
import { ShopContext } from "@/context/ShopContext";
import { useGettingProductCartHook } from "@/hooks/GettingProductCart";
import { useRemoveProductCartHook } from "@/hooks/RemoveProductCart";
import { useSetCartQuantityHook } from "@/hooks/SetCartQuantity";
import { cepErrorMessage, useValidateCepHook } from "@/hooks/ValidateCep";
import {
  cardInstallmentsErrorMessage,
  selectedCardInstallment,
  useCardInstallmentsHook,
} from "@/hooks/CardInstallments";
import {
  cartLineKey,
  formatCartPrice,
  resolveCartLine,
  type CartLineView,
} from "@/components/cart/cart-display";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  checkoutDefaultValues,
  checkoutFormSchema,
  digitsOnly,
  toCardCheckoutDraft,
  toCheckoutDraft,
  type CheckoutDraft,
  type CheckoutFormValues,
  type CheckoutItem,
} from "@/app/(withNav)/checkout/checkout-schema";
import { ContactFields } from "@/app/(withNav)/checkout/_components/contact-fields";
import { AddressFields } from "@/app/(withNav)/checkout/_components/address-fields";
import { ShippingOptions } from "@/app/(withNav)/checkout/_components/shipping-options";
import { PaymentFields } from "@/app/(withNav)/checkout/_components/payment-fields";
import { CheckoutSummary } from "@/app/(withNav)/checkout/_components/checkout-summary";
import { OrderPendingDialog } from "@/app/(withNav)/checkout/_components/order-pending-dialog";
import { useCreateCardOrderHook } from "@/hooks/CreateCardOrder";
import { useCreatePixOrderHook } from "@/hooks/CreatePixOrder";

const WHATSAPP_URL = "https://wa.me/5511970650641";

function subscribeHydration() {
  return () => {};
}

function useIsHydrated() {
  return useSyncExternalStore(subscribeHydration, () => true, () => false);
}

export function CheckoutContent() {
  const router = useRouter();
  const { currency, fetchedProducts } = useContext(ShopContext)!;
  const createPixOrder = useCreatePixOrderHook();
  const createCardOrder = useCreateCardOrderHook();
  const cartQuery = useGettingProductCartHook();
  const hydrated = useIsHydrated();
  const setQuantity = useSetCartQuantityHook();
  const removeFromCart = useRemoveProductCartHook();
  const [, setCheckoutDraft] = useState<CheckoutDraft | null>(null);
  const [selectedInstallmentCount, setSelectedInstallmentCount] = useState<number | null>(null);
  const appliedCepDigits = useRef("");

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: checkoutDefaultValues,
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const cartItems = useMemo<CheckoutItem[]>(
    () =>
      (cartQuery.data?.cart ?? []).map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        model: item.model,
        name: item.name,
      })),
    [cartQuery.data?.cart]
  );

  const lines = useMemo(
    () =>
      cartItems.map((item) =>
        resolveCartLine(
          {
            productId: item.productId,
            quantity: item.quantity,
            size: item.size ?? "",
            model: item.model,
            name: item.name,
          },
          fetchedProducts
        )
      ),
    [cartItems, fetchedProducts]
  );

  const zipCode = useWatch({ control: form.control, name: "zipCode" });
  const paymentMethod = useWatch({
    control: form.control,
    name: "paymentMethod",
  });
  const shippingServiceId = useWatch({
    control: form.control,
    name: "shippingServiceId",
  });
  const cepDigits = digitsOnly(zipCode);
  const cepQuery = useValidateCepHook(cepDigits, cartItems);
  const cepReady = cepDigits.length === 8 && cartItems.length > 0;
  const quotePending = cepReady && cepQuery.isFetching;
  const quote =
    cepReady && cepQuery.isSuccess && !cepQuery.isFetching
      ? cepQuery.data
      : undefined;
  const cepFailed = cepReady && cepQuery.isError && !cepQuery.isFetching;
  const selectedShipping = quote?.shipping.find(
    (option) => option.serviceId === shippingServiceId
  );
  const delivery = selectedShipping ? selectedShipping.price : null;
  const subtotal = cartQuery.data?.total ?? 0;
  const total = delivery == null ? subtotal : subtotal + delivery;
  const cashLabel = formatCartPrice(currency, total);
  const installmentsReady = cartItems.length > 0 && shippingServiceId.length > 0 && cepDigits.length === 8;
  const installmentsQuery = useCardInstallmentsHook(cartItems, shippingServiceId, cepDigits);
  const installmentData =
    installmentsReady && installmentsQuery.isSuccess && !installmentsQuery.isFetching
      ? installmentsQuery.data
      : undefined;
  const installmentOptions = installmentData?.installments ?? [];
  const selectedInstallment = selectedCardInstallment(installmentOptions, selectedInstallmentCount);
  const installmentsPending = installmentsReady && installmentsQuery.isFetching;
  const installmentsError =
    installmentsReady && installmentsQuery.isError && !installmentsQuery.isFetching
      ? cardInstallmentsErrorMessage(installmentsQuery.error)
      : undefined;

  useEffect(() => {
    if (!cepReady || cepFailed) {
      if (form.getValues("shippingServiceId") !== "") {
        form.setValue("shippingServiceId", "");
      }
      return;
    }

    if (!quote) return;

    const ids = quote.shipping.map((option) => option.serviceId);
    const current = form.getValues("shippingServiceId");
    if (current && ids.includes(current)) return;

    const next = ids[0] ?? "";
    if (current !== next) {
      form.setValue("shippingServiceId", next);
    }
  }, [cepFailed, cepReady, form, quote]);

  useEffect(() => {
    if (!quote) return;

    const acceptedDigits = digitsOnly(quote.zipCode);
    if (
      acceptedDigits.length !== 8 ||
      acceptedDigits === appliedCepDigits.current
    )
      return;

    appliedCepDigits.current = acceptedDigits;
    form.setValue("street", quote.street, {
      shouldTouch: true,
      shouldValidate: true,
    });
    form.setValue("neighborhood", quote.neighborhood, {
      shouldTouch: true,
      shouldValidate: true,
    });
  }, [form, quote]);

  function handleIncrease(line: CartLineView) {
    setQuantity.mutate({
      productId: line.productId,
      quantity: 1,
      size: line.size,
      name: line.name,
      model: line.model,
    });
  }

  function handleDecrease(line: CartLineView) {
    removeFromCart.mutate({
      productId: line.productId,
      quantity: 1,
      size: line.size,
      name: line.name,
      model: line.model,
      lineQuantity: line.quantity,
    });
  }

  function handleValid(values: CheckoutFormValues) {
    if (!quote || !selectedShipping) return;

    const draft = toCheckoutDraft(values, cartItems, quote.zipCode);
    setCheckoutDraft(draft);

    if (values.paymentMethod === "PIX") {
      createPixOrder.mutate(draft, {
        onSuccess: () => router.push("/pagamento/pix"),
      });
      return;
    }

    if (values.paymentMethod === "CREDIT_CARD") {
      const complement = values.complement.trim();
      const cardDraft = toCardCheckoutDraft(
        values,
        cartItems,
        quote.zipCode,
        selectedInstallment?.count ?? 1,
      );
      createCardOrder.mutate(
        {
          draft: cardDraft,
          display: {
            email: values.email.trim(),
            items: lines.map((line) => ({
              name: line.name,
              quantity: line.quantity,
              price: line.price,
              ...(line.image ? { image: line.image } : {}),
            })),
            address: {
              street: values.street.trim(),
              number: values.number.trim(),
              neighborhood: values.neighborhood.trim(),
              ...(complement ? { complement } : {}),
              city: quote.city,
              state: quote.state,
              zipCode: quote.zipCode,
            },
            deadlineDays: Math.round(selectedShipping.deadline),
            currency,
            total: selectedInstallment?.total ?? subtotal + selectedShipping.price,
          },
        },
        { onSuccess: () => router.push("/pagamento/confirmado") },
      );
      return;
    }

    toast.success("Dados conferidos.");
  }

  const pendingLineKey = pendingKey(setQuantity, removeFromCart);
  const orderPending = createPixOrder.isPending || createCardOrder.isPending;
  const orderPendingTitle = createPixOrder.isPending
    ? "Gerando o PIX"
    : "Processando o pagamento";
  const finishDisabled = quotePending || !selectedShipping || orderPending;
  const summaryProps = {
    lines,
    currency,
    subtotal,
    delivery,
    pendingLineKey,
    installment: selectedInstallment
      ? { count: selectedInstallment.count, installmentValue: selectedInstallment.installmentValue }
      : null,
    onIncrease: handleIncrease,
    onDecrease: handleDecrease,
  };

  let body: ReactNode = (
    <div className="lg:grid lg:min-h-[calc(100dvh-2.75rem)] lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,1fr)]">
      <div className="px-4 py-6 sm:px-6 lg:py-10 lg:pr-8">
        <form
          className="mx-auto flex w-full max-w-3xl flex-col gap-6 lg:mr-0 lg:ml-auto"
          noValidate
          onSubmit={form.handleSubmit(handleValid)}
        >
          <ContactFields control={form.control} />
          <AddressFields
            control={form.control}
            cityState={quote ? `${quote.city}/${quote.state}` : undefined}
            cepError={cepFailed ? cepErrorMessage(cepQuery.error) : undefined}
            cepConfirmed={Boolean(quote)}
            cepLoading={quotePending}
          />

          <ShippingOptions
            currency={currency}
            options={quote?.shipping ?? []}
            value={shippingServiceId}
            pending={quotePending}
            cepReady={cepReady}
            cepFailed={cepFailed}
            empty={Boolean(quote && quote.shipping.length === 0)}
            error={
              form.formState.isSubmitted
                ? form.formState.errors.shippingServiceId?.message
                : undefined
            }
            onChange={(serviceId) =>
              form.setValue("shippingServiceId", serviceId, {
                shouldValidate: true,
              })
            }
          />
          <div className="overflow-hidden rounded-lg bg-neutral-100 lg:hidden">
            <CheckoutSummary {...summaryProps} />
           
          </div>

          <PaymentFields
            control={form.control}
            paymentMethod={paymentMethod}
            currency={currency}
            installments={installmentOptions}
            selectedCount={selectedInstallment?.count ?? null}
            installmentsPending={installmentsPending}
            installmentsError={installmentsError}
            onInstallmentChange={setSelectedInstallmentCount}
            cashLabel={cashLabel}
            finishDisabled={finishDisabled}
            submitting={orderPending}
          />
        </form>
      </div>
      <aside className="hidden border-neutral-200 bg-white lg:block lg:border-l">
        <div className="lg:sticky lg:top-6">
          <CheckoutSummary {...summaryProps} />
        </div>
      </aside>
    </div>
  );
  if (!hydrated || cartQuery.isPending) {
    body = (
      <AccessState
        title="Carregando carrinho"
        description="Buscando os produtos do seu carrinho."
        icon={<Loader2Icon className="animate-spin" />}
      />
    );
  } else if (cartQuery.isError) {
    body = (
      <AccessState
        title="Não foi possível carregar o carrinho"
        description="Tente de novo."
        action={
          <Button type="button" onClick={() => cartQuery.refetch()}>
            Tentar de novo
          </Button>
        }
      />
    );
  } else if (lines.length === 0) {
    body = (
      <AccessState
        title="Seu carrinho está vazio"
        description={<Link href="/">Voltar para a loja</Link>}
      />
    );
  }

  const showsOrder =
    hydrated &&
    !cartQuery.isPending &&
    !cartQuery.isError &&
    lines.length > 0;

  return (
    <div>
      <div className="bg-blue-600 py-2 text-center text-sm font-medium text-white">
        <p className="flex items-center justify-center gap-2">
          <LockIcon aria-hidden />
          ESTE É UM AMBIENTE 100% SEGURO
        </p>
      </div>
      {showsOrder ? (
        body
      ) : (
        <div className="mx-auto w-full max-w-3xl px-4 py-6">{body}</div>
      )}
      <OrderPendingDialog open={orderPending} title={orderPendingTitle} />
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        className="fixed right-4 bottom-24 z-40 flex items-center gap-2 rounded-full bg-promo px-4 py-2 text-sm font-medium text-promo-foreground shadow-lg lg:bottom-4"
      >
        <MessageCircleIcon aria-hidden />
        Fale conosco pelo Whatsapp
      </a>
    </div>
  );
}

function AccessState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon ?? <ShoppingCartIcon />}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}

function pendingKey(
  setQuantity: {
    isPending: boolean;
    variables?: { productId: string; size: string; model?: string };
  },
  removeFromCart: {
    isPending: boolean;
    variables?: { productId: string; size: string; model?: string };
  }
) {
  if (setQuantity.isPending && setQuantity.variables) {
    return cartLineKey(
      setQuantity.variables.productId,
      setQuantity.variables.size,
      setQuantity.variables.model
    );
  }

  if (removeFromCart.isPending && removeFromCart.variables) {
    return cartLineKey(
      removeFromCart.variables.productId,
      removeFromCart.variables.size,
      removeFromCart.variables.model
    );
  }

  return undefined;
}
