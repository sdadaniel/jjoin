/**
 * 인증 서비스 인스턴스 생성 및 초기화
 * 애플리케이션 전역에서 사용할 수 있는 인증 서비스 인스턴스를 제공합니다.
 */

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

        // Zustand store 업데이트는 전역 AuthProvider에서 처리
    }

    return authServiceInstance;
}
