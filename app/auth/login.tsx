import { getAuthService } from "@/service/auth";
import { AuthProviderType } from "@/service/auth/types";
import { useUserStore } from "@/store";
import { initializeKakaoSDK } from "@react-native-kakao/core";
import { useEffect } from "react";
import { Button, Platform, View } from "react-native";

const LoginScreen = () => {
    const { isInitializing } = useUserStore();
    const authService = getAuthService();

    useEffect(() => {
        initializeKakaoSDK("0c6f28ea1ffc98dc0e091e1fac9a1336");
    }, []);

    useEffect(() => {
        // auth state 변경 감지 (로그인 성공 시 리다이렉트는 useAuthGuard에서 처리됨)
        const unsubscribe = authService.onAuthStateChanged(() => {
            // 로그인 성공 시 리다이렉트는 useAuthGuard에서 처리됨
        });

        return () => unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onAppleSignIn = async () => {
        try {
            await authService.signIn(AuthProviderType.APPLE);
            // 로그인 성공 시 리다이렉트는 useAuthGuard에서 처리됨
        } catch (error) {
            console.error("Apple Sign in error:", error);
        }
    };

    const onKakaoSignIn = async () => {
        try {
            await authService.signIn(AuthProviderType.KAKAO);
            // 로그인 성공 시 리다이렉트는 useAuthGuard에서 처리됨
        } catch (error) {
            console.error("Kakao Sign in error:", error);
        }
    };

    // 초기화 중이면 로딩 화면 표시
    if (isInitializing) {
        return (
            <View
                style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <Button title="Loading..." disabled />
            </View>
        );
    }

    return (
        <View
            className="flex-1 items-center justify-center"
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 20,
            }}
        >
            {Platform.OS === "ios" && (
                <View>
                    {(() => {
                        const AppleButton = authService
                            .getProvider(AuthProviderType.APPLE)
                            ?.getSignInButton?.(onAppleSignIn);
                        return AppleButton ? (
                            <AppleButton onPress={onAppleSignIn} />
                        ) : (
                            <Button
                                title="Sign In with Apple"
                                onPress={onAppleSignIn}
                            />
                        );
                    })()}
                </View>
            )}

            <Button title="Sign In with Kakao" onPress={onKakaoSignIn} />
        </View>
    );
};

export default LoginScreen;
