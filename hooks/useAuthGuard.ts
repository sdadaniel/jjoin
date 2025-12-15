import { useUserStore } from "@/store";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";

interface UseAuthGuardOptions {
    requireAuth: boolean;
}

export function useAuthGuard({ requireAuth = true }: UseAuthGuardOptions) {
    const { user } = useUserStore();
    const router = useRouter();

    useFocusEffect(
        useCallback(() => {
            // 인증이 필요한 페이지인 경우
            if (requireAuth && !user) {
                router.replace("/auth/sign-in");
            }
            // 인증이 필요 없는 페이지인 경우 (로그인 페이지 등)
            else if (!requireAuth && user) {
                // user가 있으면 메인 페이지로 리다이렉트
                router.replace("/home");
            }
        }, [user, requireAuth, router])
    );
}
