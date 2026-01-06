/**
 * 방 멤버 정보 업데이트 뮤테이션 훅 (탈퇴 해제 등)
 */

import { roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface UpdateMemberByRoomMemberIdParams {
    id: number;
    type: string;
    reason: string | null;
    treat_member_id?: number | null;
    roomId: number;
}

export function useUpdateMemberByRoomMemberId() {
    const queryClient = useQueryClient();

    return useMutation<any, Error, UpdateMemberByRoomMemberIdParams>({
        mutationFn: async (params) => {
            const { roomId, ...rest } = params;
            return await roomService.updateMemberByRoomMemberId(rest);
        },
        onSuccess: (data, variables) => {
            // 멤버 정보 업데이트 성공 시 관련 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "detail", variables.roomId],
            });
        },
    });
}
