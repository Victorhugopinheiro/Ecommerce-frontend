"use client";

import { AuthProvider } from "@/context/authContext";
import { LoginDialog } from "@/components/login-dialog";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ToastContainer } from "react-toastify";
import { ShopProvider } from "@/context/ShopContext";
import "react-toastify/dist/ReactToastify.css";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ShopProvider>
          {children}
          <LoginDialog />
          <ToastContainer />
        </ShopProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}