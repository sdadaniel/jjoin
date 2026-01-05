/**
 * 대분류/소분류 기준으로 쪼인을 검색하는 React Query 훅
 */

import { useCategories } from "@/hooks/common";
import { roomService, Room } from "@/service/room/roomService";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

interface UseRoomsSearchParams {
    selectedMainCategory: string; // "all" 또는 first_depth 값
    selectedSubCategory: string; // "all" 또는 category.id (문자열)
    limit?: number;
}

export function useRoomsSearch({
    selectedMainCategory,
    selectedSubCategory,
    limit = 100,
}: UseRoomsSearchParams) {
    const { categories } = useCategories();

    // 검색에 사용할 category_id 배열 계산
    const categoryIds = useMemo(() => {
        if (!categories || categories.length === 0) {
            return null; // 전체 검색
        }

        // "전체" 선택 시
        if (selectedMainCategory === "all") {
            return null; // 전체 검색
        }

        // 대분류에 속하는 모든 카테고리 찾기
        const mainCategoryCats = categories.filter(
            (cat) => (cat.first_depth || cat.name) === selectedMainCategory
        );

        // 소분류가 "전체"가 아닌 경우, 특정 소분류만 필터링
        if (selectedSubCategory !== "all") {
            const subCategoryId = parseInt(selectedSubCategory, 10);
            if (!isNaN(subCategoryId)) {
                // 특정 소분류만 검색
                return [subCategoryId];
            }
        }

        // 대분류의 모든 소분류 category_id 배열 반환
        const ids = mainCategoryCats.map((cat) => cat.id);
        return ids.length > 0 ? ids : null;
    }, [categories, selectedMainCategory, selectedSubCategory]);

    return useQuery<Room[]>({
        queryKey: [
            "rooms",
            "search",
            selectedMainCategory,
            selectedSubCategory,
            categoryIds,
        ],
        queryFn: async () => {
            return await roomService.findRoomByCategoryId(categoryIds, limit);
        },
        enabled: true,
        staleTime: 1000 * 60 * 2, // 2분간 캐시 유지
    });
}
