/**
 * 방 생성 뮤테이션 훅
 */

import { useToast } from "@/context/toast";
import { InsertRoomParams, roomService } from "@/service/room/roomService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export function useInsertRoom() {
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    return useMutation<void, Error, InsertRoomParams>({
        mutationFn: async (params: InsertRoomParams) => {
            await roomService.insertRoom(params);
        },
        onSuccess: (data, variables) => {
            // 방 생성 성공 시 관련 쿼리 무효화
            // member_id로 조회하는 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "member", variables.member_id],
            });
            // 카테고리별 방 목록도 무효화
            queryClient.invalidateQueries({
                queryKey: ["room", "category"],
            });
        },
        onError: (error: any) => {
            if (error?.code === "23505") {
                Alert.alert(
                    "이미 사용 중인 쪼인명입니다. 다른 이름을 사용해주세요."
                );
            } else {
                throw error;
            }
        },
    });
}
