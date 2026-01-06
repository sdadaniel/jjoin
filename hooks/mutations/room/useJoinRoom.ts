/**
 * 방 가입 뮤테이션 훅
 */

import { roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useJoinRoom() {
    const queryClient = useQueryClient();

    return useMutation<
        any,
        Error,
        { room_id: number; member_id: number }
    >({
        mutationFn: async (params) => {
            return await roomService.joinRoom(params);
        },
        onSuccess: (data, variables) => {
            // 방 가입 성공 시 관련 쿼리 무효화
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
    });
}
