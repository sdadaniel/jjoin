/**
 * 카카오 로그인 서비스 구현 (Supabase 연동)
 */

import { supabase } from "@/util/supabase";
import { initializeKakaoSDK } from "@react-native-kakao/core";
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

            // 카카오 SDK 초기화 확인 및 실행
            // login.tsx에서 이미 초기화했지만, 서비스에서도 확인
            initializeKakaoSDK("0c6f28ea1ffc98dc0e091e1fac9a1336");

            // 카카오 로그인 실행
            console.log("카카오 login() 함수 호출 시작...");
            let kakaoToken;
            try {
                kakaoToken = await login({
                    useKakaoAccountLogin: false,
                });
                console.log("카카오 login() 성공");
            } catch (loginError: any) {
                console.error("카카오 login() 실패:", loginError);
                // 네트워크 에러인 경우 더 명확한 메시지 제공
                if (
                    loginError.message?.includes("Network request failed") ||
                    loginError.message?.includes("network")
                ) {
                    throw new Error(
                        "네트워크 연결을 확인해주세요. 카카오 로그인을 위해 인터넷 연결이 필요합니다."
                    );
                }
                throw loginError;
            }

            // Access Token 확인
            if (!kakaoToken.accessToken) {
                throw new Error("카카오 Access Token을 가져올 수 없습니다.");
            }

            // 카카오 사용자 프로필 가져오기
            let profile = null;
            try {
                profile = await me();
                console.log("카카오 프로필 가져오기 성공");
            } catch (profileError: any) {
                console.warn("카카오 프로필 가져오기 실패:", profileError);
                // 프로필 가져오기 실패해도 계속 진행 (토큰은 있으므로)
            }

            // profile이 null인 경우 처리
            if (!profile) {
                console.warn(
                    "카카오 프로필이 null입니다. 기본 정보로 진행합니다."
                );
            }

            // Identity Token 확인
            // 기본 로그인 방식에서는 idToken이 없을 수 있으므로 accessToken 사용 고려
            if (!kakaoToken.idToken) {
                throw new Error(
                    "카카오 Identity Token을 가져올 수 없습니다. 카카오 계정 로그인을 사용해주세요."
                );
            }

            // Supabase로 로그인 (idToken 사용)
            const { data, error } = await supabase.auth.signInWithIdToken({
                provider: "kakao",
                token: kakaoToken.idToken,
            });

            if (error) {
                console.error("Supabase 로그인 에러:", error);
                throw error;
            }

            if (!data?.user) {
                throw new Error("사용자 정보를 가져올 수 없습니다.");
            }

            const supabaseUser = data.user;

            const user = this.mapSupabaseUserToUser(supabaseUser, profile);
            user.provider = this.providerType;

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
        } else if (error.message?.includes("Network request failed")) {
            code = "NETWORK_ERROR";
            message = "네트워크 연결을 확인해주세요.";
        } else if (error.message?.includes("Cannot read property")) {
            code = "NULL_REFERENCE_ERROR";
            message = "로그인 처리 중 오류가 발생했습니다. 다시 시도해주세요.";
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
