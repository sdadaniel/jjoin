import { getAuthService } from "@/service/auth";
import { AuthProviderType, SignInResult } from "@/service/auth/types";
import { fetchMemberByUuid } from "@/service/member";
import { User } from "@/service/member/type";
import { useUserStore } from "@/store";
import { useRouter } from "expo-router";
import React, { createContext, useCallback, useContext, useMemo } from "react";

interface AuthContextValue {
    user: User | null;
    signIn: (providerType: AuthProviderType) => Promise<SignInResult>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { user, setUser } = useUserStore();
    const authService = getAuthService();
    const router = useRouter();

    const signIn = useCallback(
        async (providerType: AuthProviderType) => {
            const result = await authService.signIn(providerType);
            const member = await fetchMemberByUuid(result?.uuid);
            // // 기존 유저면 provider에서 store를 갱신
            if (!result?.needSignUp && result?.user) {
                setUser(member);
            }

            // 유저가 없으면 sign-up 페이지로 이동
            if (result?.needSignUp) {
                router.push({
                    pathname: "/auth/sign-up",
                    params: { uuid: result?.uuid },
                });
            } else if (providerType === AuthProviderType.KAKAO) {
                router.replace("/home");
            }
            // Apple 로그인 성공 시 리다이렉트는 useAuthGuard에서 처리됨

            return result;
        },
        [setUser, authService, router]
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
        }),
        [user, signIn, signOut]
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
