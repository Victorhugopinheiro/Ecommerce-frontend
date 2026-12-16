import axios from "axios";
import { z } from "zod";
import api from "@/service/api";
import { axiosMessage } from "@/lib/session";

export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Informe o e-mail.")
        .pipe(z.email("E-mail inválido.")),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

const forgotPasswordResponseSchema = z.object({
    success: z.boolean(),
    message: z.string().optional(),
});

const forgotPasswordSent =
    "Se existir uma conta para esse e-mail, enviamos um link para redefinir a senha.";

const forgotPasswordFallback = "Não foi possível enviar o link. Tente de novo.";

export async function requestForgotPassword(email: string) {
    try {
        const response = await api.post("/api/users/forgot-password", { email });
        const parsed = forgotPasswordResponseSchema.safeParse(response.data);

        if (!parsed.success) {
            return { ok: false as const, message: forgotPasswordFallback };
        }

        if (!parsed.data.success) {
            return {
                ok: false as const,
                message: parsed.data.message?.trim() || forgotPasswordFallback,
            };
        }

        return {
            ok: true as const,
            message: parsed.data.message?.trim() || forgotPasswordSent,
        };
    } catch (error) {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;

        if (status === 400 || status === 429) {
            return { ok: false as const, message: axiosMessage(error, forgotPasswordFallback) };
        }

        return { ok: false as const, message: forgotPasswordFallback };
    }
}
