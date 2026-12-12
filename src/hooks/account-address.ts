import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";
import api from "@/service/api";
import type { AddressFormValues } from "@/app/minhaConta/profile/_components/address-schema";
import {
    apiFailureMessage,
    axiosMessage,
    fetchSession,
    guestSession,
    isUnauthorized,
    sessionQueryKey,
} from "@/lib/session";

const ADDRESS_COUNTRY = "Brasil";

export type AddressActionResult =
    | { status: "success" }
    | { status: "guest" }
    | { status: "error"; message: string };

async function syncAddresses(queryClient: QueryClient): Promise<AddressActionResult> {
    try {
        const snapshot = await fetchSession();
        queryClient.setQueryData(sessionQueryKey, snapshot);

        if (snapshot.status === "guest") {
            return { status: "guest" };
        }

        return { status: "success" };
    } catch {
        return {
            status: "error",
            message: "Não foi possível atualizar os endereços. Atualize a página.",
        };
    }
}

function settleRequestError(error: unknown, queryClient: QueryClient, fallback: string): AddressActionResult {
    if (isUnauthorized(error)) {
        queryClient.setQueryData(sessionQueryKey, guestSession);
        return { status: "guest" };
    }

    return { status: "error", message: axiosMessage(error, fallback) };
}

async function postAddress(values: AddressFormValues, queryClient: QueryClient): Promise<AddressActionResult> {
    const fallback = "Não foi possível incluir o endereço.";

    try {
        const response = await api.post("/api/address/addAddress", {
            street: values.street,
            number: values.number,
            city: values.city,
            state: values.state,
            zipCode: values.zipCode,
            phone: values.phone,
            country: ADDRESS_COUNTRY,
        });
        const failure = apiFailureMessage(response.data, fallback);

        if (failure) {
            return { status: "error", message: failure };
        }
    } catch (error) {
        return settleRequestError(error, queryClient, fallback);
    }

    return syncAddresses(queryClient);
}

async function postPrimaryAddress(addressId: string, queryClient: QueryClient): Promise<AddressActionResult> {
    const fallback = "Não foi possível tornar este endereço o principal.";

    try {
        const response = await api.post(
            `/api/address/changePrimaryAddress/${encodeURIComponent(addressId)}`,
            {},
        );
        const failure = apiFailureMessage(response.data, fallback);

        if (failure) {
            return { status: "error", message: failure };
        }
    } catch (error) {
        return settleRequestError(error, queryClient, fallback);
    }

    return syncAddresses(queryClient);
}

export function useAddAddress() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (values: AddressFormValues) => postAddress(values, queryClient),
    });
}

export function useChangePrimaryAddress() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (addressId: string) => postPrimaryAddress(addressId, queryClient),
    });
}
