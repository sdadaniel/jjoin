/**
 * 방 멤버 강제 탈퇴 뮤테이션 훅
 */

import { roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface DeleteMemberByRoomMemberIdParams {
    reason: string;
    treatMemberId: number;
    memberId: number;
    roomId: number;
}

export function useDeleteMemberByRoomMemberId() {
    const queryClient = useQueryClient();

    return useMutation<any, Error, DeleteMemberByRoomMemberIdParams>({
        mutationFn: async (params) => {
            const { memberId, roomId, reason, treatMemberId } = params;
            console.log({ params });
            return await roomService.deleteMemberByRMId({
                member_id: memberId,
                room_id: roomId,
                reason,
                treat_member_id: treatMemberId,
            });
        },
        onSuccess: (data, variables) => {
            // 강제 탈퇴 성공 시 관련 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "detail", variables.roomId],
            });
        },
    });
}
