import { INTEREST_TAGS } from "@/feature/profile/const";
import { Category } from "@/store/categoriesStore";

/**
 * interest 키를 한국어 label로 변환
 * @param interestKey interest 키 (예: "운동:걷기", "사교:맛집")
 * @returns 한국어 label (예: "걷기", "맛집")
 */
export function getInterestLabel(interestKey: string): string {
    const [first_depth, second_depth] = interestKey.split(":");
    const tag = INTEREST_TAGS.find(
        (tag) =>
            tag.first_depth === first_depth && tag.second_depth === second_depth
    );
    return tag?.second_depth || interestKey; // 찾지 못하면 원본 반환
}

/**
 * categoryId를 기준으로 소카테고리 정보만 반환
 * @param interestId categoryId (예: 17, 21, 24)
 * @param categories useCategories로 가져온 categories 배열
 * @returns 소카테고리 label (예: "걷기", "맛집")
 */
export function getInterestSecondDepthLabel(
    interestId: number,
    categories: Category[] | null
): string {
    if (!categories || categories.length === 0) {
        return interestId.toString();
    }

    const category = categories.find((cat) => cat.id === interestId);
    if (!category) {
        return interestId.toString();
    }

    // second_depth가 있으면 우선 사용, 없으면 name 사용
    return (
        (category as any).second_depth || category.name || interestId.toString()
    );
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
