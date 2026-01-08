/**
 * 방 멤버 정보 업데이트 뮤테이션 훅 (탈퇴 해제 등)
 */

import { roomService, type MemberType } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface UpdateMemberByRoomMemberIdParams {
    member_id: number;
    room_id: number;
    type: MemberType;
    reason: string | null;
    treat_member_id?: number | null;
}

export function useUpdateMemberByRoomMemberId() {
    const queryClient = useQueryClient();

    return useMutation<any, Error, UpdateMemberByRoomMemberIdParams>({
        mutationFn: async (params) => {
            return await roomService.updateMemberByRMId({
                ...params,
                treat_member_id: params.treat_member_id ?? null,
            });
        },
        onSuccess: (data, variables) => {
            // 멤버 정보 업데이트 성공 시 관련 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "detail", variables.room_id],
            });
        },
    });
}
