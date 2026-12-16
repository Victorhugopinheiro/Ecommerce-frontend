import { z } from "zod";
import api from "@/service/api";
import { axiosMessage } from "@/lib/session";

export const registerSchema = z.object({
    username: z.string().trim().min(1, "Informe o nome de usuário."),
    email: z
        .string()
        .trim()
        .min(1, "Informe o e-mail.")
        .pipe(z.email("E-mail inválido.")),
    password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

const registerResponseSchema = z.object({
    success: z.boolean(),
    message: z.string().optional(),
});

const registerFallback = "Não foi possível criar a conta. Tente de novo.";

export async function requestRegister(username: string, email: string, password: string) {
    try {
        const response = await api.post("/api/users/register", { username, email, password });
        const parsed = registerResponseSchema.safeParse(response.data);

        if (!parsed.success) {
            return { ok: false as const, message: registerFallback };
        }

        if (!parsed.data.success) {
            return { ok: false as const, message: parsed.data.message?.trim() || registerFallback };
        }

        return { ok: true as const };
    } catch (error) {
        return { ok: false as const, message: axiosMessage(error, registerFallback) };
    }
}
