/**
 * 방 ID로 방 정보를 조회하는 React Query 훅 (일반 버전, Suspense 미지원)
 */

import { RoomDetail, roomService } from "@/service/room/roomService";
import { useQuery } from "@tanstack/react-query";

export function useRoomByRoomIdNonSuspense(roomId: number) {
    return useQuery<RoomDetail>({
        queryKey: ["room", "detail", roomId],
        queryFn: async () => {
            const data = await roomService.getRoomByRoomId(roomId);
            return data;
        },
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });
}
