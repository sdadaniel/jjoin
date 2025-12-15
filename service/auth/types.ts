/**
 * 인증 관련 공통 타입 정의
 */

export enum AuthProviderType {
    GOOGLE = "google",
    KAKAO = "kakao",
    APPLE = "apple",
    EMAIL = "email",
    PHONE = "phone",
}

export interface User {
    id: number;
    uuid: string;
    nickname: string;
    gender: "male" | "female";
    birth_date: string;
    introduction: string | null;
    region_codes: string[];
    interests: string[];
    file_url: string;
    created_at: string;
    meeting_atmosphere: string;
    meeting_form: string;
    meeting_frequency: string;
    [key: string]: any;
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
