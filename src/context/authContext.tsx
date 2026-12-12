"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    fetchSession,
    guestSession,
    sessionQueryKey,
    type SessionPerson,
    type SessionStatus,
} from "@/lib/session";

type AuthContextValue = {
    status: SessionStatus;
    person: SessionPerson | null;
    refreshSession: () => Promise<void>;
    markAsGuest: () => void;
    loginOpen: boolean;
    setLoginOpen: (open: boolean) => void;
    openLogin: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
    const value = useContext(AuthContext);

    if (!value) {
        throw new Error("AuthProvider ausente.");
    }

    return value;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const queryClient = useQueryClient();
    const [loginOpen, setLoginOpen] = useState(false);
    const sessionQuery = useQuery({
        queryKey: sessionQueryKey,
        queryFn: fetchSession,
        retry: false,
        staleTime: Infinity,
        refetchOnMount: false,
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
    });

    const status: SessionStatus = sessionQuery.isPending
        ? "loading"
        : sessionQuery.isError
            ? "error"
            : sessionQuery.data.status;

    const person = status === "authenticated" && sessionQuery.data?.status === "authenticated"
        ? sessionQuery.data.person
        : null;

    const refreshSession = useCallback(async () => {
        await queryClient.resetQueries({ queryKey: sessionQueryKey });
    }, [queryClient]);

    const markAsGuest = useCallback(() => {
        queryClient.setQueryData(sessionQueryKey, guestSession);
    }, [queryClient]);

    const openLogin = useCallback(() => {
        setLoginOpen(true);
    }, []);

    const value = useMemo<AuthContextValue>(() => ({
        status,
        person,
        refreshSession,
        markAsGuest,
        loginOpen,
        setLoginOpen,
        openLogin,
    }), [status, person, refreshSession, markAsGuest, loginOpen, openLogin]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
