import { getAuthService } from "@/service/auth";
import { AuthProviderType, SignInResult } from "@/service/auth/types";
import { fetchMemberByUuid } from "@/service/member";
import { User } from "@/service/member/type";
import { useUserStore } from "@/store";
import { supabase } from "@/util/supabase";
import { useRouter } from "expo-router";
import React, { createContext, useCallback, useContext, useMemo } from "react";

interface AuthContextValue {
    user: User | null;
    signIn: (providerType: AuthProviderType) => Promise<SignInResult>;
    signOut: () => Promise<void>;
    refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { user, setUser } = useUserStore();
    const authService = getAuthService();
    const router = useRouter();

    const refreshUser = useCallback(async () => {
        const {
            data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user?.id) {
            setUser(null);
            return null;
        }

        const member = await fetchMemberByUuid(session.user.id);
        setUser(member);
        return member;
    }, [setUser]);

    const signIn = useCallback(
        async (providerType: AuthProviderType) => {
            const result = await authService.signIn(providerType);
            const member = await fetchMemberByUuid(result?.uuid);
            // // 기존 유저면 provider에서 store를 갱신
            if (!result?.needSignUp && result?.user) {
                setUser(member);
            }

            return result;
        },
        [setUser, authService]
    );

    const signOut = useCallback(async () => {
        // 에러 여부와 상관없이 상태 초기화와 라우팅을 보장
        try {
            router.replace("/auth/sign-in");
            setUser(null);
            await authService.signOut().catch((e: any) => {
                if (
                    e?.message &&
                    e.message.includes("authentication tokens not exist")
                ) {
                    console.warn("signOut: tokens already cleared");
                    return;
                }
                throw e;
            });
        } catch (e) {
            console.error(e);
        } finally {
            router.replace("/auth/sign-in");
        }
    }, [authService, router, setUser]);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            signIn,
            signOut,
            refreshUser,
        }),
        [user, signIn, signOut, refreshUser]
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
