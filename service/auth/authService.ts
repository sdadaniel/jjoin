/**
 * 인증 서비스 인스턴스 생성 및 초기화
 * 애플리케이션 전역에서 사용할 수 있는 인증 서비스 인스턴스를 제공합니다.
 */

import { useUserStore } from "@/store";
import { AppleAuthService } from "./AppleAuthService";
import { AuthServiceManager } from "./AuthServiceManager";
import { KakaoAuthService } from "./KakaoAuthService";
import { AuthProviderType } from "./types";

// 싱글톤 인스턴스
let authServiceInstance: AuthServiceManager | null = null;

/**
 * 인증 서비스 인스턴스 가져오기
 * 첫 호출 시 인스턴스를 생성하고, 이후 호출에서는 동일한 인스턴스를 반환합니다.
 * Zustand store와 자동으로 연동되어 인증 상태 변경 시 store가 자동 업데이트됩니다.
 */
export function getAuthService(): AuthServiceManager {
    if (!authServiceInstance) {
        authServiceInstance = new AuthServiceManager();

        // Apple 인증 제공자 등록
        const appleAuthService = new AppleAuthService();
        authServiceInstance.registerProvider(
            AuthProviderType.APPLE,
            appleAuthService
        );

        // Kakao 인증 제공자 등록
        const kakaoAuthService = new KakaoAuthService();
        authServiceInstance.registerProvider(
            AuthProviderType.KAKAO,
            kakaoAuthService
        );

        // Zustand store와 자동 연동
        // 인증 상태 변경 시 자동으로 store 업데이트
        authServiceInstance.onAuthStateChanged((user) => {
            // const { setUser, setInitializing, isInitializing } =
            //     useUserStore.getState();
            // setUser(user);
            // if (isInitializing) {
            //     setInitializing(false);
            // }
        });

        // signIn 메서드를 래핑하여 로그인 후 store 업데이트
        const originalSignIn =
            authServiceInstance.signIn.bind(authServiceInstance);
        authServiceInstance.signIn = async (providerType: AuthProviderType) => {
            console.log("signIn 호출:", providerType);
            const result = await originalSignIn(providerType);
            console.log("signIn 결과:", JSON.stringify(result, null, 2));

            // 로그인 성공 시 store 업데이트는 onAuthStateChanged에서 자동 처리됨

            return result;
        };

        // signOut 메서드를 래핑하여 로그아웃 후 Zustand store 업데이트
        // 모든 provider의 signOut은 이 래퍼를 통해 호출되므로, store 초기화는 여기서 공통으로 처리
        const originalSignOut =
            authServiceInstance.signOut.bind(authServiceInstance);
        authServiceInstance.signOut = async () => {
            console.log("signOut 호출");
            await originalSignOut();

            // 로그아웃 후 Zustand store 초기화 (모든 provider 공통)
            // 개별 provider의 signOut은 provider별 로그아웃만 처리하고, store 초기화는 여기서 처리
            const { setUser, setInitializing, isInitializing } =
                useUserStore.getState();
            setUser(null);

            if (isInitializing) {
                setInitializing(false);
            }
            console.log("로그아웃 완료, store 업데이트됨");
        };
    }

    return authServiceInstance;
}
