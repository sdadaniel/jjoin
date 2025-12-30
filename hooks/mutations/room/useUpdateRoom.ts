/**
 * 방 수정 뮤테이션 훅
 */

import { useToast } from "@/context";
import { roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export interface UpdateRoomParams {
    id: number;
    name: string;
    category_id: number;
    description: string;
    region_code: string;
    max_members: number;
    link_url?: string;
    file_url: string[];
    main_file_url: string;
}

export function useUpdateRoom() {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    return useMutation<void, Error, UpdateRoomParams>({
        mutationFn: async (params: UpdateRoomParams) => {
            await roomService.updateRoom(params);
        },
        onSuccess: (data, variables) => {
            // 방 수정 성공 시 관련 쿼리 무효화
            // 방 상세 조회 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "detail", variables.id],
            });
            // member_id로 조회하는 쿼리 무효화 (방 목록)
            queryClient.invalidateQueries({
                queryKey: ["room", "member"],
            });
            // 카테고리별 방 목록도 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "category"],
            });
        },
        onError: (error: any) => {
            // unique constraint 오류 (23505) 감지
            if (error?.code === "23505") {
                showToast(
                    "이미 사용 중인 쪼인명입니다. 다른 이름을 사용해주세요."
                );
            } else {
                throw error;
            }
        },
    });
}
