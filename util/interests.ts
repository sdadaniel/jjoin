import { INTEREST_TAGS } from "@/feature/profile/const";

/**
 * interest 키를 한국어 label로 변환
 * @param interestKey interest 키 (예: "운동:걷기", "사교:맛집")
 * @returns 한국어 label (예: "걷기", "맛집")
 */
export function getInterestLabel(interestKey: string): string {
    const [first_depth, second_depth] = interestKey.split(":");
    const tag = INTEREST_TAGS.find(
        (tag) =>
            tag.first_depth === first_depth &&
            tag.second_depth === second_depth
    );
    return tag?.second_depth || interestKey; // 찾지 못하면 원본 반환
}

/**
 * interest 키 배열을 한국어 label 배열로 변환
 * @param interestKeys interest 키 배열 (예: ["운동:걷기", "사교:맛집"])
 * @returns 한국어 label 배열 (예: ["걷기", "맛집"])
 */
export function formatInterests(interestKeys?: string[] | null): string[] {
    if (!interestKeys || interestKeys.length === 0) {
        return [];
    }

    return interestKeys.map((key) => getInterestLabel(key));
}
