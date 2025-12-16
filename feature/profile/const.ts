/**
 * 프로필 관련 공용 상수
 */

// ==================== 기본 정보 ====================

export const PROFILE_LABELS = {
    nickname: "닉네임",
    gender: "성별",
    birthDate: "생년월일",
    activityRegion: "활동지역",
    interests: "관심분야",
    introduction: "자기소개",
} as const;

export const PROFILE_PLACEHOLDERS = {
    nickname: "닉네임을 설정해주세요",
    birthDate: "생년월일",
    activityRegion: "최대 2개까지 선택할 수 있어요",
    interests: "최대 5개까지 선택할 수 있어요",
    introduction: "간단한 자기소개를 작성해주세요",
} as const;

export const GENDER_OPTIONS = [
    { value: "male" as const, label: "남" },
    { value: "female" as const, label: "여" },
] as const;

export const DATE_PICKER_TEXTS = {
    title: "생년월일 선택",
    cancel: "취소",
    confirm: "확인",
} as const;

export const DATE_PICKER_CONFIG = {
    maximumDate: new Date(),
    minimumDate: new Date(1900, 0, 1),
    locale: "ko-KR",
} as const;

// ==================== 관심분야 ====================

export type InterestCategory =
    | "exercise"
    | "outdoor"
    | "social"
    | "hobby"
    | "culture"
    | "self-improvement"
    | "other";

export interface InterestTag {
    id: string;
    label: string;
    category: InterestCategory;
}

export const INTEREST_TAGS: InterestTag[] = [
    // 운동
    { id: "walking", label: "걷기", category: "exercise" },
    { id: "badminton", label: "배드민턴", category: "exercise" },
    { id: "bicycle", label: "자전거", category: "exercise" },
    { id: "swimming", label: "수영", category: "exercise" },
    { id: "yoga", label: "요가", category: "exercise" },
    { id: "health", label: "헬스", category: "exercise" },
    { id: "pilates", label: "필라테스", category: "exercise" },
    // 아웃도어
    { id: "hiking", label: "등산", category: "outdoor" },
    { id: "camping", label: "캠핑", category: "outdoor" },
    { id: "backpacking", label: "백패킹", category: "outdoor" },
    { id: "fishing", label: "낚시", category: "outdoor" },
    { id: "strolling", label: "산책", category: "outdoor" },
    { id: "trekking", label: "트래킹", category: "outdoor" },
    { id: "travel", label: "여행", category: "outdoor" },
    // 사교
    { id: "food", label: "맛집", category: "social" },
    { id: "volunteering", label: "봉사", category: "social" },
    { id: "local", label: "지역", category: "social" },
    { id: "drinks", label: "주류", category: "social" },
    // 취미
    { id: "photography", label: "사진", category: "hobby" },
    { id: "dance", label: "댄스", category: "hobby" },
    { id: "music", label: "음악", category: "hobby" },
    { id: "instrument", label: "악기", category: "hobby" },
    { id: "crafting", label: "만들기", category: "hobby" },
    { id: "handicraft", label: "공예", category: "hobby" },
    { id: "reading", label: "독서", category: "hobby" },
    // 문화예술
    { id: "exhibition", label: "전시", category: "culture" },
    { id: "performance", label: "공연", category: "culture" },
    { id: "movie", label: "영화", category: "culture" },
    { id: "writing", label: "글쓰기", category: "culture" },
    // 자기계발
    { id: "language", label: "외국어", category: "self-improvement" },
    { id: "fintech", label: "재태크", category: "self-improvement" },
    { id: "side-hustle", label: "부업", category: "self-improvement" },
    {
        id: "self-employment",
        label: "자영업",
        category: "self-improvement",
    },
    {
        id: "it-digital",
        label: "IT/디지털",
        category: "self-improvement",
    },
    // 기타
    { id: "other", label: "기타", category: "other" },
];

export interface CategoryLabel {
    key: InterestCategory;
    value: string;
}

export const CATEGORY_LABELS: CategoryLabel[] = [
    { key: "exercise", value: "운동" },
    { key: "outdoor", value: "아웃도어" },
    { key: "social", value: "사교" },
    { key: "hobby", value: "취미" },
    { key: "culture", value: "문화예술" },
    { key: "self-improvement", value: "자기계발" },
    { key: "other", value: "기타" },
] as const;

// ==================== 제한 ====================

export const MAX_REGIONS = 2;
export const MAX_INTERESTS = 3;
export const MIN_INTERESTS = 1;
export const MAX_INTRODUCTION_LENGTH = 500;
