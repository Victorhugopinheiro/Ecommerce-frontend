import { z } from "zod";
import api from "@/service/api";
import { axiosMessage, isUnauthorized } from "@/lib/session";

const logoutResponseSchema = z.object({
    success: z.boolean(),
    message: z.string().optional(),
});

const logoutFallback = "Não foi possível sair. Tente de novo.";

export async function requestLogout() {
    try {
        const response = await api.post("/api/users/logout", {});
        const parsed = logoutResponseSchema.safeParse(response.data);

        if (!parsed.success) {
            return { ok: false as const, message: logoutFallback };
        }

        if (!parsed.data.success) {
            return { ok: false as const, message: parsed.data.message?.trim() || logoutFallback };
        }

        return { ok: true as const };
    } catch (error) {
        if (isUnauthorized(error)) {
            return { ok: true as const };
        }

        return { ok: false as const, message: axiosMessage(error, logoutFallback) };
    }
}
