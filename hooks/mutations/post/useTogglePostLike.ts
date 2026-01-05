/**
 * 게시글 좋아요 토글 뮤테이션 훅
 */

import { contentService } from "@/service/content/contentService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export interface TogglePostLikeParams {
    postId: number;
    memberId: number;
}

export function useTogglePostLike() {
    const queryClient = useQueryClient();

    return useMutation<
        { action: "inserted" | "deleted"; data: any },
        Error,
        TogglePostLikeParams
    >({
        mutationFn: async ({ postId, memberId }) => {
            return await contentService.toggleLike("POST", postId, memberId);
        },
        onSuccess: (data, variables) => {
            // 게시글 상세 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["post", variables.postId],
            });
            // 게시글 목록 쿼리도 무효화
            queryClient.invalidateQueries({
                queryKey: ["posts"],
            });
        },
        onError: (err: Error) => {
            Alert.alert(
                "오류",
                err.message || "좋아요 처리 중 오류가 발생했습니다."
            );
        },
    });
}
