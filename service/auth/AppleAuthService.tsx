import { fetchMemberByUuid } from "@/service/member";
import { supabase } from "@/util/supabase";
import * as AppleAuthentication from "expo-apple-authentication";
import { Platform } from "react-native";
import { IAuthProvider } from "./AuthProviderInterface";
import { AuthError, AuthProviderType, SignInResult } from "./types";

/**
 * Apple 로그인 서비스 (KakaoAuthService 흐름과 동일하게 member 조회 기반)
 */
export class AppleAuthService implements IAuthProvider {
    readonly providerType = AuthProviderType.APPLE;

    async signIn(): Promise<SignInResult> {
        try {
            if (Platform.OS !== "ios") {
                throw new Error("Apple 로그인은 iOS에서만 사용할 수 있습니다.");
            }

            const isAvailable = await AppleAuthentication.isAvailableAsync();
            if (!isAvailable) {
                throw new Error(
                    "Apple 로그인을 사용할 수 없습니다. 실제 iOS 기기에서 테스트해주세요."
                );
            }

            console.log("=== Apple 로그인 시작 ===");
            const credential = await AppleAuthentication.signInAsync({
                requestedScopes: [
                    AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
                    AppleAuthentication.AppleAuthenticationScope.EMAIL,
                ],
            });

            if (!credential.identityToken) {
                throw new Error("Apple Identity Token을 가져올 수 없습니다.");
            }

            const { data, error } = await supabase.auth.signInWithIdToken({
                provider: "apple",
                token: credential.identityToken,
            });
            console.log({ signInWithIdToken: data, error });

            if (error) throw error;

            const uuid = data?.user?.id || "";

            // member 테이블 조회
            const member = await fetchMemberByUuid(uuid);
            console.log({ member });

            if (!member) {
                return {
                    uuid,
                    user: null,
                    credential: null,
                    hasUserRow: false,
                    isCompleted: false,
                    needSignUp: true,
                };
            }

            const hasUserRow = !!member;
            const isCompleted = !!member?.is_completed;
            const needSignUp = !hasUserRow;

            return {
                uuid,
                user: member,
                credential: {
                    identityToken: credential.identityToken,
                    authorizationCode: credential.authorizationCode,
                    user: credential.user,
                    email: credential.email,
                    fullName: credential.fullName,
                },
                hasUserRow,
                isCompleted,
                needSignUp,
                needAdditionalInfo: !hasUserRow || !isCompleted,
            };
        } catch (error: any) {
            const authError = this.mapErrorToAuthError(error);
            throw authError;
        }
    }

    async signOut(): Promise<void> {
        try {
            await supabase.auth.signOut();
            console.log("Apple Supabase 로그아웃");
        } catch (error: any) {
            console.error(error);
            const authError = this.mapErrorToAuthError(error);
            throw authError;
        }
    }

    async getCurrentUser(): Promise<any | null> {
        const {
            data: { session },
        } = await supabase.auth.getSession();
        if (!session?.user?.id) return null;
        return await fetchMemberByUuid(session.user.id);
    }

    getSignInButton(
        onPress: () => void
    ): React.ComponentType<{ onPress: () => void }> | null {
        if (Platform.OS !== "ios") return null;

        const ButtonComponent: React.FC<{ onPress: () => void }> = (props) => {
            return (
                <AppleAuthentication.AppleAuthenticationButton
                    buttonType={
                        AppleAuthentication.AppleAuthenticationButtonType
                            .SIGN_IN
                    }
                    buttonStyle={
                        AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                    }
                    cornerRadius={5}
                    style={{ width: "100%", height: 52 }}
                    onPress={props.onPress}
                />
            );
        };
        return ButtonComponent;
    }

    private mapErrorToAuthError(error: any): AuthError {
        let message = "로그인 중 오류가 발생했습니다.";
        let code = "UNKNOWN_ERROR";

        if (error.code === "ERR_REQUEST_CANCELED") {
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
