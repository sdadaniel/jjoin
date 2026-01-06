/**
 * 방 나가기 뮤테이션 훅
 */

import { roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useLeaveRoom() {
    const queryClient = useQueryClient();

    return useMutation<any, Error, { room_member_id: number; room_id: number }>(
        {
            mutationFn: async (params) => {
                return await roomService.exitRoom({
                    id: params.room_member_id,
                });
            },
            onSuccess: (data, variables) => {
                // 방 나가기 성공 시 관련 쿼리 무효화
                queryClient.invalidateQueries({
                    queryKey: ["room", "detail", variables.room_id],
                });
                queryClient.invalidateQueries({
                    queryKey: ["room", "member"],
                });
                queryClient.invalidateQueries({
                    queryKey: ["room", "category"],
                });
            },
        }
    );
}
