import { useMutation } from "@tanstack/react-query";
import { requestForgotPassword } from "@/lib/forgot-password";

export function useForgotPassword() {
    return useMutation({
        mutationFn: (email: string) => requestForgotPassword(email),
    });
}
