import { useAuth } from "@/context";
import { roomService } from "@/service/room/roomService";
import { useQuery } from "@tanstack/react-query";

// 사용자 역할 타입
export type UserRole = "OPERATOR" | "MEMBER" | "NON_MEMBER";

/**
 * 쪼인에서의 사용자 역할을 계산하는 훅
 * @param roomId 쪼인 ID
 * @returns 사용자 역할 (OPERATOR | MEMBER | NON_MEMBER)
 */
export function useUserRole(roomId: number | null): UserRole {
    const { user } = useAuth();
    const { data: room } = useQuery({
        queryKey: ["room", "detail", roomId],
        queryFn: async () => {
            if (!roomId) return null;
            return await roomService.getRoomByRoomId(roomId);
        },
        enabled: !!roomId,
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });

    if (!roomId || !room || !user) {
        return "NON_MEMBER";
    }

    // 방장인지 확인
    const isOperator = room.member_id === user.id;

    // 멤버인지 확인 (종료되지 않은 멤버만)
    const members = room.room_member || [];
    const isMember = members.some(
        (member: any) => member.member?.id === user.id && !member.terminated_at
    );

    if (isOperator) {
        return "OPERATOR";
    }

    if (isMember) {
        return "MEMBER";
    }

    return "NON_MEMBER";
}
