/**
 * 댓글 좋아요 토글 뮤테이션 훅
 */

import { contentService } from "@/service/content/contentService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export interface ToggleReplyLikeParams {
    replyId: number;
    memberId: number;
    postId: number;
}

export function useToggleReplyLike() {
    const queryClient = useQueryClient();

    return useMutation<
        { action: "inserted" | "deleted"; data: any },
        Error,
        ToggleReplyLikeParams
    >({
        mutationFn: async ({ replyId, memberId }) => {
            return await contentService.toggleLike("REPLY", replyId, memberId);
        },
        onSuccess: (data, variables) => {
            // 댓글 목록 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["replies", variables.postId],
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
