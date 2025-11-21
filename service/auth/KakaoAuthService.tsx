/**
 * 카카오 로그인 서비스 구현 (Supabase 연동)
 */

import { supabase } from "@/util/supabase";
import { login, logout, me } from "@react-native-kakao/user";
import { IAuthProvider } from "./AuthProvider";
import { AuthError, AuthProviderType, SignInResult } from "./types";

export class KakaoAuthService implements IAuthProvider {
    readonly providerType = AuthProviderType.KAKAO;

    /**
     * 카카오 로그인 실행
     */
    async signIn(): Promise<SignInResult> {
        try {
            console.log("=== 카카오 로그인 시작 ===");
            // 카카오 로그인 실행
            // idToken을 받기 위해 openid 스코프 포함
            const kakaoToken = await login({
                useKakaoAccountLogin: true,
                scopes: ["profile_nickname", "profile_image", "openid"],
            });
            console.log({ kakaoToken });

            console.log("카카오 로그인 토큰 받음:", {
                accessToken: kakaoToken.accessToken ? "있음" : "없음",
                refreshToken: kakaoToken.refreshToken ? "있음" : "없음",
                idToken: kakaoToken.idToken ? "있음" : "없음",
            });

            // Identity Token 확인
            if (!kakaoToken.idToken) {
                throw new Error("카카오 Identity Token을 가져올 수 없습니다.");
            }

            // 카카오 사용자 프로필 가져오기
            const profile = await me();
            console.log("카카오 프로필 받음:", {
                id: profile.id,
                email: profile.email ? "있음" : "없음",
                nickname: profile.nickname ? "있음" : "없음",
            });

            // Supabase로 로그인 (idToken 사용)
            const { data, error } = await supabase.auth.signInWithIdToken({
                provider: "kakao",
                token: kakaoToken.idToken,
            });

            if (error) {
                throw error;
            }

            if (!data.user) {
                throw new Error("사용자 정보를 가져올 수 없습니다.");
            }

            const supabaseUser = data.user;

            const user = this.mapSupabaseUserToUser(supabaseUser, profile);
            user.provider = this.providerType;

            console.log("=== 카카오 로그인 성공 ===");
            console.log("User:", user);

            return {
                user,
                credential: {
                    idToken: kakaoToken.idToken,
                    accessToken: kakaoToken.accessToken,
                    refreshToken: kakaoToken.refreshToken,
                    profile: profile,
                },
            };
        } catch (error: any) {
            const authError = this.mapErrorToAuthError(error);
            throw authError;
        }
    }

    /**
     * 로그아웃 실행
     */
    async signOut(): Promise<void> {
        try {
            // 카카오 로그아웃
            try {
                await logout();
            } catch (error) {
                console.warn("카카오 로그아웃 실패 (무시됨):", error);
            }
            // Supabase 로그아웃
            await supabase.auth.signOut();
        } catch (error: any) {
            const authError = this.mapErrorToAuthError(error);
            throw authError;
        }
    }

    /**
     * 현재 로그인된 사용자 정보 가져오기
     */
    async getCurrentUser(): Promise<any | null> {
        const {
            data: { session },
        } = await supabase.auth.getSession();
        return session?.user ? this.mapSupabaseUserToUser(session.user) : null;
    }

    /**
     * 카카오 로그인 버튼 컴포넌트 반환 (선택적)
     */
    getSignInButton(
        onPress: () => void
    ): React.ComponentType<{ onPress: () => void }> | null {
        // 카카오는 기본 버튼 컴포넌트를 제공하지 않으므로 null 반환
        // 필요시 커스텀 버튼을 만들 수 있음
        return null;
    }

    /**
     * Supabase User를 User 타입으로 변환
     */
    private mapSupabaseUserToUser(supabaseUser: any, kakaoProfile?: any): any {
        // 카카오 프로필에서 이름 정보 가져오기
        let displayName = null;
        if (kakaoProfile?.nickname) {
            displayName = kakaoProfile.nickname;
        }

        return {
            uid: supabaseUser.id,
            email: supabaseUser.email || kakaoProfile?.email || null,
            displayName:
                displayName ||
                supabaseUser.user_metadata?.full_name ||
                supabaseUser.user_metadata?.name ||
                supabaseUser.user_metadata?.nickname ||
                null,
            photoURL:
                supabaseUser.user_metadata?.avatar_url ||
                supabaseUser.user_metadata?.picture ||
                kakaoProfile?.profileImageUrl ||
                null,
        };
    }

    /**
     * 에러를 AuthError 타입으로 변환
     */
    private mapErrorToAuthError(error: any): AuthError {
        let message = "로그인 중 오류가 발생했습니다.";
        let code = "UNKNOWN_ERROR";

        if (
            error.code === "CANCELLED" ||
            error.code === "ERR_REQUEST_CANCELED"
        ) {
            code = "ERR_REQUEST_CANCELED";
            message = "로그인이 취소되었습니다.";
        } else if (error.message) {
            message = error.message;
            code = error.code || code;
        }

        return {
            code,
            message,
        };
    }
}
