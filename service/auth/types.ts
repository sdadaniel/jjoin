/**
 * 인증 관련 공통 타입 정의
 */

import type { User } from "@/service/member/type";

export enum AuthProviderType {
    GOOGLE = "google",
    KAKAO = "kakao",
    APPLE = "apple",
    EMAIL = "email",
    PHONE = "phone",
}

export interface AuthError {
    code: string;
    message: string;
}

export interface SignInResult {
    uuid: string;
    user: User | null;
    credential?: any;
    hasUserRow?: boolean;
    isCompleted?: boolean;
    needAdditionalInfo?: boolean;
    needSignUp?: boolean;
}

export interface AuthState {
    user: User | null;
    loading: boolean;
    error: AuthError | null;
}
