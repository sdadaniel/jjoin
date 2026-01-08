/**
 * 방 ID로 방 정보를 조회하는 React Query 훅 (Suspense 지원)
 */

import { RoomDetail, roomService } from "@/service/room/roomService";
import { useSuspenseQuery } from "@tanstack/react-query";

export function useRoomByRoomId({
    roomId,
    includeBanned = false,
}: {
    roomId: number;
    includeBanned?: boolean;
}) {
    return useSuspenseQuery<RoomDetail>({
        queryKey: ["room", "detail", roomId, includeBanned],
        queryFn: async () => {
            const data = await roomService.getRoomByRoomId(
                roomId,
                includeBanned
            );
            return data;
        },
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });
}
