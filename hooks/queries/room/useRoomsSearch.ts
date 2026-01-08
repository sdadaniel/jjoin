/**
 * 대분류/소분류 기준으로 쪼인을 검색하는 React Query 훅
 */

import { Room, roomService } from "@/service/room/roomService";
import { useQuery } from "@tanstack/react-query";

interface UseRoomsSearchParams {
    category_dep1_name: string; //대분류 카테고리 이름 또는  "all"
    category_dep2_name: string; //중분류 카테고리 이름 또는  "all"
    limit?: number;
}

export function useRoomsSearch({
    category_dep1_name,
    category_dep2_name,
    limit = 100,
}: UseRoomsSearchParams) {
    return useQuery<Room[]>({
        queryKey: ["rooms", "search", category_dep1_name, category_dep2_name],
        queryFn: async () => {
            return await roomService.findRoomByCategoryId(
                category_dep1_name,
                category_dep2_name,
                limit
            );
        },
        enabled: true,
        staleTime: 1000 * 60 * 2, // 2분간 캐시 유지
    });
}
