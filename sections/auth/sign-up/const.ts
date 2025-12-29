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
