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

export interface InterestTag {
    first_depth: string;
    second_depth: string;
}

export const INTEREST_TAGS: InterestTag[] = [
    // 운동
    { first_depth: "운동", second_depth: "걷기" },
    { first_depth: "운동", second_depth: "배드민턴" },
    { first_depth: "운동", second_depth: "자전거" },
    { first_depth: "운동", second_depth: "수영" },
    { first_depth: "운동", second_depth: "요가" },
    { first_depth: "운동", second_depth: "헬스" },
    { first_depth: "운동", second_depth: "필라테스" },
    // 아웃도어
    { first_depth: "아웃도어", second_depth: "등산" },
    { first_depth: "아웃도어", second_depth: "캠핑" },
    { first_depth: "아웃도어", second_depth: "백패킹" },
    { first_depth: "아웃도어", second_depth: "낚시" },
    { first_depth: "아웃도어", second_depth: "산책" },
    { first_depth: "아웃도어", second_depth: "트래킹" },
    { first_depth: "아웃도어", second_depth: "여행" },
    // 사교
    { first_depth: "사교", second_depth: "맛집" },
    { first_depth: "사교", second_depth: "봉사" },
    { first_depth: "사교", second_depth: "지역" },
    { first_depth: "사교", second_depth: "주류" },
    // 취미
    { first_depth: "취미", second_depth: "사진" },
    { first_depth: "취미", second_depth: "댄스" },
    { first_depth: "취미", second_depth: "음악" },
    { first_depth: "취미", second_depth: "악기" },
    { first_depth: "취미", second_depth: "만들기" },
    { first_depth: "취미", second_depth: "공예" },
    { first_depth: "취미", second_depth: "독서" },
    // 문화예술
    { first_depth: "문화예술", second_depth: "전시" },
    { first_depth: "문화예술", second_depth: "공연" },
    { first_depth: "문화예술", second_depth: "영화" },
    { first_depth: "문화예술", second_depth: "글쓰기" },
    // 자기계발
    { first_depth: "자기계발", second_depth: "외국어" },
    { first_depth: "자기계발", second_depth: "재태크" },
    { first_depth: "자기계발", second_depth: "부업" },
    { first_depth: "자기계발", second_depth: "자영업" },
    { first_depth: "자기계발", second_depth: "IT/디지털" },
    // 기타
    { first_depth: "기타", second_depth: "기타" },
];

// ==================== 제한 ====================

export const MAX_REGIONS = 2;
export const MAX_INTERESTS = 3;
export const MIN_INTERESTS = 1;
export const MAX_INTRODUCTION_LENGTH = 500;
