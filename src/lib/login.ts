import { z } from "zod";
import api from "@/service/api";
import { axiosMessage } from "@/lib/session";

export const loginSchema = z.object({
    email: z.string().trim().min(1, "Informe o e-mail."),
    password: z.string().trim().min(1, "Informe a senha."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

const loginResponseSchema = z.object({
    success: z.boolean(),
    message: z.string().optional(),
});

const loginFallback = "Não foi possível entrar. Tente de novo.";

export async function requestLogin(email: string, password: string) {
    try {
        const response = await api.post("/api/users/login", { email, password });
        const parsed = loginResponseSchema.safeParse(response.data);

        if (!parsed.success) {
            return { ok: false as const, message: loginFallback };
        }

        if (!parsed.data.success) {
            return { ok: false as const, message: parsed.data.message?.trim() || loginFallback };
        }

        return { ok: true as const };
    } catch (error) {
        return { ok: false as const, message: axiosMessage(error, loginFallback) };
    }
}
