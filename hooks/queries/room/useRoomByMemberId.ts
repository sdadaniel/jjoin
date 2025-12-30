/**
 * 멤버 ID로 참여 중인 방 목록을 조회하는 React Query 훅
 */

import {
    RoomByMemberIdResponse,
    RoomService,
} from "@/service/room/roomService";
import { useQuery } from "@tanstack/react-query";

const roomService = new RoomService();

export function useRoomByMemberId(memberId: number | null | undefined) {
    return useQuery<RoomByMemberIdResponse | null>({
        queryKey: ["room", "member", memberId],
        queryFn: async () => {
            if (!memberId) {
                return null;
            }
            return await roomService.getRoomByMemberId(memberId);
        },
        enabled: !!memberId, // memberId가 있을 때만 쿼리 실행
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });
}
