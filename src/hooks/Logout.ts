import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/authContext";
import { requestLogout } from "@/lib/logout";

export function useLogout() {
    const queryClient = useQueryClient();
    const { markAsGuest } = useAuth();

    return useMutation({
        mutationFn: requestLogout,
        onSuccess: (result) => {
            if (!result.ok) {
                return;
            }

            markAsGuest();
            queryClient.removeQueries({ queryKey: ["user-orders"] });
            void queryClient.invalidateQueries({ queryKey: ["getting-product-cart"] });
        },
    });
}
