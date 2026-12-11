"use client";

import { useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2Icon, ShoppingCartIcon } from "lucide-react";
import { ShopContext } from "@/context/ShopContext";
import { AuthContext } from "@/context/authContext";
import { useGettingProductCartHook } from "@/hooks/GettingProductCart";
import { Badge } from "@/components/ui/badge";
import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { useRemoveProductCartHook } from "@/hooks/RemoveProductCart";
import { useSetCartQuantityHook } from "@/hooks/SetCartQuantity";
import type { Product } from "@/types/mongoose.gen";
import { BuyTogether } from "@/components/cart/buy-together";
import { CartLine } from "@/components/cart/cart-line";
import { CartSummary } from "@/components/cart/cart-summary";
import {
    cartLineKey,
    firstProductSize,
    resolveCartLine,
    type CartLineView,
} from "@/components/cart/cart-display";

const SUGGESTION_LIMIT = 8;
const DESKTOP_CART_QUERY = "(min-width: 1024px)";

function subscribeDesktopCart(onStoreChange: () => void) {
    const media = window.matchMedia(DESKTOP_CART_QUERY);
    media.addEventListener("change", onStoreChange);
    return () => media.removeEventListener("change", onStoreChange);
}

function useDesktopCart() {
    return useSyncExternalStore(
        subscribeDesktopCart,
        () => window.matchMedia(DESKTOP_CART_QUERY).matches,
        () => false,
    );
}

export function CartSheet() {
    const router = useRouter();
    const isDesktopCart = useDesktopCart();
    const { authenticated } = useContext(AuthContext)!;
    const {
        currency,
        cartToggle,
        setCartToggle,
        fetchedProducts,
    } = useContext(ShopContext)!;

    const { data, isPending, isError } = useGettingProductCartHook(authenticated);
    const items = data?.cart ?? [];

    const setQuantity = useSetCartQuantityHook();
    const removeFromCart = useRemoveProductCartHook();

    const lines = items.map((item) => resolveCartLine(item, fetchedProducts));
    const itemCount = lines.reduce((total, line) => {
        if (line.quantity < 1) {
            return total;
        }
        return total + line.quantity;
    }, 0);

    const cartProductIds = new Set(lines.map((line) => line.productId));
    const suggestions = (fetchedProducts ?? [])
        .filter((product) => !cartProductIds.has(String(product._id)))
        .slice(0, SUGGESTION_LIMIT);

    const pendingLineKey = pendingKey(setQuantity, removeFromCart);

    useEffect(() => {
        if (!cartToggle) {
            document.body.removeAttribute("data-cart-open");
            return;
        }

        document.body.setAttribute("data-cart-open", "");
        return () => {
            document.body.removeAttribute("data-cart-open");
        };
    }, [cartToggle]);

    function handleIncrease(line: CartLineView) {
        setQuantity.mutate({
            productId: line.productId,
            quantity: line.quantity + 1,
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

    function handleAddSuggestion(product: Product) {
        setQuantity.mutate({
            productId: String(product._id),
            quantity: 1,
            size: firstProductSize(product),
            name: product.name,
            model: product.models?.[0]?.name,
        });
    }

    return (
        <Sheet
            open={cartToggle}
            onOpenChange={setCartToggle}
            modal={!isDesktopCart}
            disablePointerDismissal={isDesktopCart}
        >
            <SheetContent
                side="right"
                showOverlay={!isDesktopCart}
                className="w-full gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-none lg:data-[side=right]:w-(--cart-panel-width) lg:data-[side=right]:max-w-(--cart-panel-width)"
            >
                <SheetHeader className="flex-row items-center gap-2 pr-12">
                    <SheetTitle>Carrinho</SheetTitle>
                    {authenticated ? <Badge variant="secondary">{itemCount}</Badge> : null}
                    {authenticated ? null : (
                        <SheetDescription className="sr-only">
                            Entre na sua conta para ver o carrinho
                        </SheetDescription>
                    )}
                </SheetHeader>

                <ScrollArea className="min-h-0 flex-1">
                    <div className="flex flex-col gap-4 px-4 pb-4">
                        {authenticated && isPending ? (
                            <CartStatusState
                                title="Carregando carrinho"
                                description="Buscando os produtos do seu carrinho."
                                icon={<Loader2Icon className="animate-spin" />}
                            />
                        ) : authenticated && isError ? (
                            <CartStatusState
                                title="Não foi possível carregar o carrinho"
                                description="Tente abrir o carrinho de novo."
                            />
                        ) : authenticated && lines.length > 0 ? (
                            lines.map((line, index) => (
                                <div
                                    key={cartLineKey(line.productId, line.size, line.model)}
                                    className="flex flex-col gap-4"
                                >
                                    {index > 0 ? <Separator /> : null}
                                    <CartLine
                                        line={line}
                                        currency={currency}
                                        isPending={
                                            pendingLineKey ===
                                            cartLineKey(line.productId, line.size, line.model)
                                        }
                                        onIncrease={handleIncrease}
                                        onDecrease={handleDecrease}
                                    />
                                </div>
                            ))
                        ) : (
                            <CartEmptyState authenticated={authenticated} />
                        )}

                        {authenticated && !isPending && !isError ? (
                            <BuyTogether
                                products={suggestions}
                                currency={currency}
                                pendingProductId={
                                    setQuantity.isPending ? setQuantity.variables?.productId : undefined
                                }
                                onAdd={handleAddSuggestion}
                            />
                        ) : null}
                    </div>
                </ScrollArea>

                {authenticated && !isPending && !isError ? (
                    <>
                        <Separator />
                        <SheetFooter>
                            <CartSummary
                                currency={currency}
                                total={data?.total ?? 0}
                                canCheckout={lines.length > 0}
                                onCheckout={() => {
                                    setCartToggle(false);
                                    router.push("/checkout");
                                }}
                            />
                        </SheetFooter>
                    </>
                ) : null}
            </SheetContent>
        </Sheet>
    );
}

function CartStatusState({
    title,
    description,
    icon,
}: {
    title: string;
    description: string;
    icon?: ReactNode;
}) {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon">{icon ?? <ShoppingCartIcon />}</EmptyMedia>
                <EmptyTitle>{title}</EmptyTitle>
                <EmptyDescription>{description}</EmptyDescription>
            </EmptyHeader>
        </Empty>
    );
}

function CartEmptyState({ authenticated }: { authenticated: boolean }) {
    if (!authenticated) {
        return (
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <ShoppingCartIcon />
                    </EmptyMedia>
                    <EmptyTitle>Entre para ver o carrinho</EmptyTitle>
                    <EmptyDescription>
                        <Link href="/login">Fazer login</Link> para adicionar produtos.
                    </EmptyDescription>
                </EmptyHeader>
            </Empty>
        );
    }

    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <ShoppingCartIcon />
                </EmptyMedia>
                <EmptyTitle>Seu carrinho está vazio</EmptyTitle>
                <EmptyDescription>Adicione um produto para continuar.</EmptyDescription>
            </EmptyHeader>
        </Empty>
    );
}

function pendingKey(
    setQuantity: { isPending: boolean; variables?: { productId: string; size: string; model?: string } },
    removeFromCart: { isPending: boolean; variables?: { productId: string; size: string; model?: string } },
) {
    if (setQuantity.isPending && setQuantity.variables) {
        return cartLineKey(
            setQuantity.variables.productId,
            setQuantity.variables.size,
            setQuantity.variables.model,
        );
    }

    if (removeFromCart.isPending && removeFromCart.variables) {
        return cartLineKey(
            removeFromCart.variables.productId,
            removeFromCart.variables.size,
            removeFromCart.variables.model,
        );
    }

    return undefined;
}
