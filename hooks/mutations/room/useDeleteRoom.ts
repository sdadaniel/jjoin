/**
 * 방 삭제 뮤테이션 훅
 */

import { roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeleteRoom() {
    const queryClient = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: async (roomId: number) => {
            await roomService.deleteRoomByRoomId(roomId);
        },
        onSuccess: (data, roomId) => {
            // 방 삭제 성공 시 관련 쿼리 무효화
            // 무효화만 하고 리페치는 필요할 때 자동으로 수행되도록 함
            // 방 상세 조회 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "detail", roomId],
            });
            // member_id로 조회하는 쿼리 무효화 (방 목록)
            // invalidateQueries만 사용하여 즉시 리페치하지 않음
            queryClient.invalidateQueries({
                queryKey: ["room", "member"],
            });
            // 카테고리별 방 목록도 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "category"],
            });
        },
    });
}
