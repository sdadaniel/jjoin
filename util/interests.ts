import { INTEREST_TAGS } from "@/sections/auth/sign-up/const";

/**
 * interest ID를 한국어 label로 변환
 * @param interestId interest ID (예: "walking", "food")
 * @returns 한국어 label (예: "걷기", "맛집")
 */
export function getInterestLabel(interestId: string): string {
    const tag = INTEREST_TAGS.find((tag) => tag.id === interestId);
    return tag?.label || interestId; // 찾지 못하면 원본 반환
}

/**
 * interest ID 배열을 한국어 label 배열로 변환
 * @param interestIds interest ID 배열 (예: ["walking", "food"])
 * @returns 한국어 label 배열 (예: ["걷기", "맛집"])
 */
export function formatInterests(interestIds?: string[] | null): string[] {
    if (!interestIds || interestIds.length === 0) {
        return [];
    }

    return interestIds.map((id) => getInterestLabel(id));
}

