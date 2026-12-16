import { useMutation } from "@tanstack/react-query";
import { requestResetPassword } from "@/lib/reset-password";

export function useResetPassword() {
    return useMutation({
        mutationFn: (input: { token: string; password: string }) =>
            requestResetPassword(input.token, input.password),
    });
}
