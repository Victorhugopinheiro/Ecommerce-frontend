import axios from "axios";
import { z } from "zod";
import api from "@/service/api";

export const sessionQueryKey = ["session"] as const;

export type SessionAddress = {
    id: string;
    street: string;
    number: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
    isPrimary: boolean;
};

export type SessionPerson = {
    name: string;
    email: string;
    phone: string;
    addresses: SessionAddress[];
};

export type SessionSnapshot =
    | { status: "authenticated"; person: SessionPerson }
    | { status: "guest" };

export type SessionStatus = "loading" | "authenticated" | "guest" | "error";

export const guestSession: SessionSnapshot = { status: "guest" };

const addressSchema = z.preprocess((value) => {
    if (!value || typeof value !== "object") {
        return value;
    }

    const record = value as Record<string, unknown>;
    const rawId = record._id ?? record.id;
    const id = typeof rawId === "string" || typeof rawId === "number" ? String(rawId) : rawId;

    return {
        id,
        street: record.street,
        number: record.number,
        city: record.city,
        state: record.state,
        zipCode: record.zipCode,
        country: record.country,
        phone: record.phone,
        isPrimary: record.isPrimary ?? false,
    };
}, z.object({
    id: z.string().min(1),
    street: z.string(),
    number: z.string(),
    city: z.string(),
    state: z.string(),
    zipCode: z.string(),
    country: z.string(),
    phone: z.string(),
    isPrimary: z.boolean(),
}));

const sessionResponseSchema = z.object({
    success: z.literal(true),
    userInfo: z.object({
        name: z.string(),
        email: z.string(),
        phone: z.string().nullish(),
    }),
    userAddresses: z.array(addressSchema),
});

const apiResultSchema = z.object({
    success: z.boolean(),
    message: z.string().optional(),
    data: z.object({
        success: z.boolean(),
        message: z.string().optional(),
    }).optional(),
});

export function isUnauthorized(error: unknown) {
    return axios.isAxiosError(error) && error.response?.status === 401;
}

export function axiosMessage(error: unknown, fallback: string) {
    if (!axios.isAxiosError(error)) {
        return fallback;
    }

    const data = error.response?.data;
    if (!data || typeof data !== "object" || !("message" in data)) {
        return fallback;
    }

    return typeof data.message === "string" && data.message.trim()
        ? data.message.trim()
        : fallback;
}

export function apiFailureMessage(data: unknown, fallback: string) {
    const parsed = apiResultSchema.safeParse(data);
    if (!parsed.success) {
        return fallback;
    }

    if (!parsed.data.success) {
        return parsed.data.message?.trim() || fallback;
    }

    if (parsed.data.data && !parsed.data.data.success) {
        return parsed.data.data.message?.trim() || parsed.data.message?.trim() || fallback;
    }

    return null;
}

export async function fetchSession(): Promise<SessionSnapshot> {
    try {
        const response = await api.get("/api/users/userDetails");
        const parsed = sessionResponseSchema.safeParse(response.data);

        if (!parsed.success) {
            throw new Error("Resposta de sessão incompleta.");
        }

        const name = parsed.data.userInfo.name.trim();
        const email = parsed.data.userInfo.email.trim();

        if (!name || !email) {
            throw new Error("Resposta de sessão incompleta.");
        }

        return {
            status: "authenticated",
            person: {
                name,
                email,
                phone: parsed.data.userInfo.phone?.trim() ?? "",
                addresses: parsed.data.userAddresses,
            },
        };
    } catch (error) {
        if (isUnauthorized(error)) {
            return guestSession;
        }

        throw error;
    }
}
