/**
 * 운영자 양도 뮤테이션 훅
 */

import { roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";

interface TransRoomParams {
    giverId: number;
    takerId: number;
    roomId: number;
}

export function useTransRoom() {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation<any, Error, TransRoomParams>({
        mutationFn: async (params) => {
            return await roomService.transRoom({
                giverId: params.giverId,
                takerId: params.takerId,
                id: params.roomId,
            });
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["room", "detail", variables.roomId],
            });
            router.back();
        },
    });
}
