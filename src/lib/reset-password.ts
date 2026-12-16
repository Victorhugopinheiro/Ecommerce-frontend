import axios from "axios";
import { z } from "zod";
import api from "@/service/api";
import { axiosMessage } from "@/lib/session";

export const resetPasswordSchema = z
    .object({
        password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "As senhas não coincidem.",
        path: ["confirmPassword"],
    });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

const resetPasswordResponseSchema = z.object({
    success: z.boolean(),
    message: z.string().optional(),
});

const resetPasswordSuccess = "Senha redefinida. Faça login novamente.";

const resetPasswordFallback = "Não foi possível redefinir a senha. Tente de novo.";

export async function requestResetPassword(token: string, password: string) {
    try {
        const response = await api.post("/api/users/reset-password", { token, password });
        const parsed = resetPasswordResponseSchema.safeParse(response.data);

        if (!parsed.success) {
            return { ok: false as const, message: resetPasswordFallback };
        }

        if (!parsed.data.success) {
            return {
                ok: false as const,
                message: parsed.data.message?.trim() || resetPasswordFallback,
            };
        }

        return {
            ok: true as const,
            message: parsed.data.message?.trim() || resetPasswordSuccess,
        };
    } catch (error) {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;

        if (status === 400 || status === 500) {
            return { ok: false as const, message: axiosMessage(error, resetPasswordFallback) };
        }

        return { ok: false as const, message: resetPasswordFallback };
    }
}
