import { z } from "zod";

export const paymentMethods = ["CREDIT_CARD", "PIX", "BOLETO"] as const;

export type PaymentMethod = (typeof paymentMethods)[number];

export type CheckoutItem = {
    productId: string;
    quantity: number;
    size?: string;
    model?: string;
    name?: string;
};

export type CheckoutDraft = {
    fullName: string;
    email: string;
    cpf: string;
    phone: string;
    items: CheckoutItem[];
    shippingServiceId: string;
    paymentMethod: PaymentMethod;
    shippingAddress: {
        street: string;
        number: string;
        neighborhood: string;
        complement?: string;
        zipCode: string;
        country: "Brasil";
    };
};

export type CardCheckoutDraft = CheckoutDraft & {
    cardNumber: string;
    cardName: string;
    cardExpiry: string;
    cardCvv: string;
    installmentCount: number;
};

export function digitsOnly(value: string) {
    return value.replace(/\D/g, "");
}

export function maskPhone(value: string) {
    const digits = digitsOnly(value).slice(0, 11);

    if (digits.length <= 10) {
        return digits.replace(/^(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
    }

    return digits.replace(/^(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
}

export function maskCpf(value: string) {
    return digitsOnly(value)
        .slice(0, 11)
        .replace(/^(\d{3})(\d)/, "$1.$2")
        .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

export function maskCep(value: string) {
    return digitsOnly(value)
        .slice(0, 8)
        .replace(/^(\d{5})(\d)/, "$1-$2");
}

export function maskCardNumber(value: string) {
    return digitsOnly(value)
        .slice(0, 19)
        .replace(/(\d{4})(?=\d)/g, "$1 ")
        .trim();
}

export function maskExpiry(value: string) {
    const digits = digitsOnly(value).slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isPersonName(value: string) {
    const parts = value.trim().split(/\s+/).filter(Boolean);
    if (parts.length < 2) return false;
    return parts.every((part) => /^[\p{L}'-]+$/u.test(part));
}

function isValidCpf(value: string) {
    const cpf = digitsOnly(value);
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

    const digitAt = (length: number) => {
        let sum = 0;
        for (let index = 0; index < length; index += 1) {
            sum += Number(cpf[index]) * (length + 1 - index);
        }
        const mod = (sum * 10) % 11;
        return mod === 10 ? 0 : mod;
    };

    return digitAt(9) === Number(cpf[9]) && digitAt(10) === Number(cpf[10]);
}

function isValidCardNumber(value: string) {
    const digits = digitsOnly(value);
    if (digits.length < 13 || digits.length > 19 || /^(\d)\1+$/.test(digits)) return false;

    let sum = 0;
    let alternate = false;
    for (let index = digits.length - 1; index >= 0; index -= 1) {
        let current = Number(digits[index]);
        if (alternate) {
            current *= 2;
            if (current > 9) current -= 9;
        }
        sum += current;
        alternate = !alternate;
    }

    return sum % 10 === 0;
}

function isExpiryValid(value: string, now = new Date()) {
    const match = /^(\d{2})\/(\d{2})$/.exec(value);
    if (!match) return false;

    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    if (month < 1 || month > 12) return false;

    const expiry = year * 12 + (month - 1);
    const current = now.getFullYear() * 12 + now.getMonth();
    return expiry >= current;
}

export const checkoutFormSchema = z
    .object({
        email: z.string().trim().email("Informe um e-mail válido."),
        fullName: z.string().trim().refine(isPersonName, "Informe nome e sobrenome, sem números."),
        phone: z.string().refine((value) => {
            const length = digitsOnly(value).length;
            return length === 10 || length === 11;
        }, "Informe o celular com DDD."),
        cpf: z.string().refine(isValidCpf, "Informe um CPF válido."),
        zipCode: z.string().refine((value) => digitsOnly(value).length === 8, "Informe um CEP válido."),
        street: z.string().trim().min(1, "Informe o endereço."),
        number: z.string().trim().min(1, "Informe o número."),
        neighborhood: z.string().trim().min(1, "Informe o bairro."),
        complement: z.string(),
        shippingServiceId: z.string().min(1, "Escolha um frete."),
        paymentMethod: z.enum(paymentMethods),
        cardNumber: z.string(),
        cardName: z.string(),
        cardExpiry: z.string(),
        cardCvv: z.string(),
    })
    .superRefine((data, context) => {
        if (data.paymentMethod !== "CREDIT_CARD") return;

        if (!isValidCardNumber(data.cardNumber)) {
            context.addIssue({
                code: "custom",
                path: ["cardNumber"],
                message: "Informe um número de cartão válido.",
            });
        }

        if (!isPersonName(data.cardName)) {
            context.addIssue({
                code: "custom",
                path: ["cardName"],
                message: "Informe o nome impresso, sem números.",
            });
        }

        if (!isExpiryValid(data.cardExpiry)) {
            context.addIssue({
                code: "custom",
                path: ["cardExpiry"],
                message: "Informe uma validade MM/AA que não esteja vencida.",
            });
        }

        const cvvLength = digitsOnly(data.cardCvv).length;
        if (cvvLength < 3 || cvvLength > 4) {
            context.addIssue({
                code: "custom",
                path: ["cardCvv"],
                message: "Informe o CVV com 3 ou 4 dígitos.",
            });
        }
    });

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const checkoutDefaultValues: CheckoutFormValues = {
    email: "",
    fullName: "",
    phone: "",
    cpf: "",
    zipCode: "",
    street: "",
    number: "",
    neighborhood: "",
    complement: "",
    shippingServiceId: "",
    paymentMethod: "CREDIT_CARD",
    cardNumber: "",
    cardName: "",
    cardExpiry: "",
    cardCvv: "",
};

export function toCheckoutDraft(
    values: CheckoutFormValues,
    items: CheckoutItem[],
    zipCode: string,
): CheckoutDraft {
    const complement = values.complement.trim();

    return {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        cpf: digitsOnly(values.cpf),
        phone: digitsOnly(values.phone),
        items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            ...(item.size ? { size: item.size } : {}),
            ...(item.model ? { model: item.model } : {}),
            ...(item.name ? { name: item.name } : {}),
        })),
        shippingServiceId: values.shippingServiceId,
        paymentMethod: values.paymentMethod,
        shippingAddress: {
            street: values.street.trim(),
            number: values.number.trim(),
            neighborhood: values.neighborhood.trim(),
            ...(complement ? { complement } : {}),
            zipCode,
            country: "Brasil",
        },
    };
}

export function toCardCheckoutDraft(
    values: CheckoutFormValues,
    items: CheckoutItem[],
    zipCode: string,
    installmentCount: number,
): CardCheckoutDraft {
    return {
        ...toCheckoutDraft(values, items, zipCode),
        cardNumber: digitsOnly(values.cardNumber),
        cardName: values.cardName.trim(),
        cardExpiry: values.cardExpiry.trim(),
        cardCvv: digitsOnly(values.cardCvv),
        installmentCount,
    };
}

