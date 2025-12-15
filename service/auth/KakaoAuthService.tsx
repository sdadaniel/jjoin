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

            // 1. 카카오 SDK 초기화
            initializeKakaoSDK("0c6f28ea1ffc98dc0e091e1fac9a1336");

            // 2. 카카오 로그인 실행
            console.log("카카오 login() 함수 호출 시작...");
            let kakaoToken;
            try {
                kakaoToken = await login({
                    useKakaoAccountLogin: false,
                });
                console.log("카카오 login() 성공");
            } catch (loginError: any) {
                console.error("카카오 login() 실패:", loginError);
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

            if (!kakaoToken.accessToken) {
                throw new Error("카카오 Access Token을 가져올 수 없습니다.");
            }

            // 3. 카카오 프로필 가져오기 (실패해도 치명적이진 않음)
            let profile = null;
            try {
                profile = await me();
                console.log("카카오 프로필 가져오기 성공");
            } catch (profileError: any) {
                console.warn("카카오 프로필 가져오기 실패:", profileError);
            }

            if (!profile) {
                console.warn(
                    "카카오 프로필이 null입니다. 기본 정보로 진행합니다."
                );
            }

            if (!kakaoToken.idToken) {
                throw new Error(
                    "카카오 Identity Token을 가져올 수 없습니다. 카카오 계정 로그인을 사용해주세요."
                );
            }

            // 4. Supabase Auth로 로그인
            const { data, error } = await supabase.auth.signInWithIdToken({
                provider: "kakao",
                token: kakaoToken.idToken,
            });

            const uuid = data?.user?.id || "";

            const supabaseUser = data.user;

            // 🔹 5. 여기부터 "우리 User 테이블" 조회 로직 추가
            //    - member 테이블의 user_id가 uuid인 값이 있는지 조회
            const { data: appUserRow, error: appUserError } = await supabase
                .from("member") // 👉 테이블명만 지정 (스키마는 supabase.ts에서 설정됨)
                .select("*") // 👉 필요한 컬럼만 선택 (예: is_completed)
                .eq("uuid", uuid)
                .maybeSingle(); // 없으면 null, 있으면 row 하나

            console.log({ appUserRow });

            if (!appUserRow) {
                return {
                    uuid,
                    user: null,
                    credential: null,
                    hasUserRow: false,
                    isCompleted: false,
                    needSignUp: true,
                };
            }

            console.log("----");

            if (appUserError) {
                console.error("User 테이블 조회 에러:", appUserError);
                // 여기서 바로 throw 할지, 그냥 로그인은 시키고 온보딩으로 보낼지는 정책에 따라 결정
                // 일단은 치명적이라고 보고 에러를 던지도록 처리
                throw new Error("회원 정보를 조회하는 중 문제가 발생했습니다.");
            }

            // User 테이블에 행이 있는지 / 온보딩이 끝났는지 판단
            const hasUserRow = !!appUserRow;
            const isCompleted = !!appUserRow?.is_completed; // 컬럼 이름에 맞게 수정
            const needSignUp = !hasUserRow; // 유저가 없으면 sign-up 필요

            // 기존 user 매핑 로직은 그대로 사용
            const user = this.mapSupabaseUserToUser(supabaseUser, profile);
            user.provider = this.providerType;

            // 🔹 6. SignInResult에 "온보딩 필요 여부" 같은 플래그를 포함해서 리턴
            return {
                uuid,
                user,
                credential: {
                    idToken: kakaoToken.idToken,
                    accessToken: kakaoToken.accessToken,
                    refreshToken: kakaoToken.refreshToken,
                    profile: profile,
                },
                hasUserRow,
                isCompleted,
                needSignUp,
                // "추가정보 입력 필요" 판단은 보통 이렇게 쓰면 됨
                needAdditionalInfo: !hasUserRow || !isCompleted,
            };
        } catch (error: any) {
            const authError = this.mapErrorToAuthError(error);
            throw authError;
        }
    }

    /**
     * 로그아웃 실행
     * 주의: 이 메서드는 provider별 로그아웃만 처리합니다.
     * Zustand store 초기화는 authService.ts의 signOut 래퍼에서 공통으로 처리됩니다.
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
