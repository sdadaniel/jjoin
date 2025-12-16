/**
 * 회원가입 단계별 정적 데이터
 */

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

// ==================== Step 1 ====================

export const STEP1_INSTRUCTION = "쪼인 시작을 위해서는\n프로필을 완성해야해요";

export const STEP1_PLACEHOLDERS = {
    nickname: "닉네임을 설정해주세요",
    birthDate: "생년월일",
    activityRegion: "최대 3개까지 선택할 수 있어요",
} as const;

export const STEP1_LABELS = {
    nickname: "닉네임",
    gender: "성별",
    birthDate: "생년월일",
    activityRegion: "활동지역",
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

// ==================== Step 2 ====================

export const STEP2_INSTRUCTION = {
    text: "선호하는",
    highlight: "모임유형을",
    suffix: "\n모두 선택해주세요",
} as const;

export const MEETING_FORM_OPTIONS = [
    {
        value: "online" as const,
        label: "비대면 모임",
        icon: "chat-bubble-outline" as React.ComponentProps<
            typeof MaterialIcons
        >["name"],
    },
    {
        value: "offline" as const,
        label: "대면 모임",
        icon: "people" as React.ComponentProps<typeof MaterialIcons>["name"],
    },
] as const;

export const MEETING_FREQUENCY_OPTIONS = [
    {
        value: "regular" as const,
        label: "정기/규칙적",
        icon: "calendar-today" as React.ComponentProps<
            typeof MaterialIcons
        >["name"],
    },
    {
        value: "one-time" as const,
        label: "일회성/번개",
        icon: "flash-on" as React.ComponentProps<typeof MaterialIcons>["name"],
    },
] as const;

export const MEETING_ATMOSPHERE_OPTIONS = [
    {
        value: "professional" as const,
        label: "성장/전문적",
        icon: "trending-up" as React.ComponentProps<
            typeof MaterialIcons
        >["name"],
    },
    {
        value: "casual" as const,
        label: "가벼움/친목",
        icon: "favorite" as React.ComponentProps<typeof MaterialIcons>["name"],
    },
] as const;

export const STEP2_SECTION_TITLES = {
    form: "모임 형태",
    frequency: "모임 빈도",
    atmosphere: "모임 분위기",
} as const;

// ==================== Step 3 ====================

export const STEP3_INSTRUCTION = {
    text: "요즘 나의",
    highlight: "관심분야를",
    suffix: "\n선택해주세요",
} as const;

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
