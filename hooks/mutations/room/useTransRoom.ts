/**
 * 운영자 양도 뮤테이션 훅
 */

import { roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface TransRoomParams {
    giverId?: number | null;
    takerId: number;
    roomId: number;
}

export function useTransRoom() {
    const queryClient = useQueryClient();

    return useMutation<any, Error, TransRoomParams>({
        mutationFn: async (params) => {
            const { roomId, ...rest } = params;
            return await roomService.transRoom(rest);
        },
        onSuccess: (data, variables) => {
            // 운영자 양도 성공 시 관련 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "detail", variables.roomId],
            });
        },
    });
}
