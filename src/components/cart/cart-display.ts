import type { CartItem } from "@/context/ShopContext";
import type { Product } from "@/types/mongoose.gen";

export type CartLineView = {
    productId: string;
    size: string;
    quantity: number;
    name: string;
    model?: string;
    price: number;
    image?: string;
};

export function formatCartPrice(currency: string, value: number) {
    const amount = new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);

    return `${currency} ${amount}`;
}

export function compareAtPrice(price: number) {
    return Number((price * 1.25).toFixed(2));
}

export function discountPercent(price: number) {
    const original = compareAtPrice(price);
    if (original <= 0) {
        return 0;
    }

    return Math.round((1 - price / original) * 100);
}

export function cartLineKey(productId: string, size: string, model?: string) {
    return `${productId}:${size}:${model ?? ""}`;
}

function matchingModel(product: Product | undefined, modelName?: string) {
    if (!product?.models?.length) {
        return undefined;
    }

    return product.models.find((entry) => entry.name === modelName) ?? product.models[0];
}

function productImage(product: Product | undefined, modelName?: string) {
    const model = matchingModel(product, modelName);
    if (model?.image) {
        return model.image;
    }

    const first = product?.image?.[0];
    return typeof first === "string" && first.length > 0 ? first : undefined;
}

export function resolveCartLine(item: CartItem, products: Product[] | undefined): CartLineView {
    const product = products?.find((entry) => String(entry._id) === String(item.productId));
    const model = matchingModel(product, item.model);
    const price =
        typeof item.price === "number" && !Number.isNaN(item.price)
            ? item.price
            : (model?.price ?? product?.price ?? 0);

    return {
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
        name: item.name || product?.name || "Produto",
        model: item.model,
        price,
        image: productImage(product, item.model),
    };
}

export function firstProductSize(product: Product) {
    const size = product.sizes?.[0];
    return typeof size === "string" ? size : "";
}

export function suggestionImage(product: Product) {
    return productImage(product, product.models?.[0]?.name);
}

export function suggestionPrice(product: Product) {
    return product.price ?? product.models?.[0]?.price ?? 0;
}
