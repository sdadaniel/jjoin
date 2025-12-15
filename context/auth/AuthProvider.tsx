import { getAuthService } from "@/service/auth";
import { AuthProviderType, SignInResult } from "@/service/auth/types";
import { fetchMemberByUuid } from "@/service/member";
import { User } from "@/service/member/type";
import { useUserStore } from "@/store";
import { supabase } from "@/util/supabase";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    signIn: (providerType: AuthProviderType) => Promise<SignInResult>;
    signOut: () => Promise<void>;
    refreshUser: () => Promise<User | null>;
    setMemberUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { user, setUser } = useUserStore();
    const [loading, setLoading] = useState(true);
    const authService = getAuthService();

    const setMemberUser = useCallback(
        (nextUser: User | null) => {
            setUser(nextUser);
        },
        [setUser]
    );

    const refreshUser = useCallback(async () => {
        const {
            data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user?.id) {
            setMemberUser(null);
            return null;
        }

        const member = await fetchMemberByUuid(session.user.id);
        setMemberUser(member);
        return member;
    }, [setMemberUser]);

    const signIn = useCallback(
        async (providerType: AuthProviderType) => {
            const result = await authService.signIn(providerType);

            // 기존 유저면 provider에서 store를 갱신
            if (!result?.needSignUp && result?.user) {
                setMemberUser(result.user);
            }

            return result;
        },
        [setMemberUser, authService]
    );

    const signOut = useCallback(async () => {
        await authService.signOut();
        setMemberUser(null);
    }, [authService, setMemberUser]);

    useEffect(() => {
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, session) => {
            if (!session?.user?.id) {
                // 세션이 없으면 명시적으로 로그아웃 처리
                await signOut();
                setMemberUser(null);
                return;
            }

            const member = await fetchMemberByUuid(session.user.id);
            setMemberUser(member);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [refreshUser, setMemberUser, signOut, authService]);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            loading,
            signIn,
            signOut,
            refreshUser,
            setMemberUser,
        }),
        [user, loading, signIn, signOut, refreshUser, setMemberUser]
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
