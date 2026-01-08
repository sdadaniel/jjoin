/**
 * 특정 사용자가 ADMIN인 방 목록을 조회하는 React Query 훅
 */

import { RoomDetail, roomService } from "@/service/room/roomService";
import { useQuery } from "@tanstack/react-query";

export function useRoomsByAdminMember(memberId: number | null | undefined) {
    return useQuery<RoomDetail[]>({
        queryKey: ["room", "admin", memberId],
        queryFn: async () => {
            if (!memberId) {
                return [];
            }
            return await roomService.getRoomsByAdminMember(memberId);
        },
        enabled: !!memberId, // memberId가 있을 때만 쿼리 실행
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });
}
