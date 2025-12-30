/**
 * 방 생성 뮤테이션 훅
 */

import { InsertRoomParams, roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useInsertRoom() {
    const queryClient = useQueryClient();

    return useMutation<void, Error, InsertRoomParams>({
        mutationFn: async (params: InsertRoomParams) => {
            await roomService.insertRoom(params);
        },
        onSuccess: (data, variables) => {
            // 방 생성 성공 시 관련 쿼리 무효화
            // member_id로 조회하는 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "member", variables.member_id],
            });
            // 카테고리별 방 목록도 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "category"],
            });
        },
    });
}
