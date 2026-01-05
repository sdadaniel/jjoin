/**
 * 댓글 삭제 뮤테이션 훅
 */

import { contentService } from "@/service/content/contentService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export interface DeleteReplyParams {
    replyId: number;
    postId: number;
}

export function useDeleteReply() {
    const queryClient = useQueryClient();

    return useMutation<void, Error, DeleteReplyParams>({
        mutationFn: async ({ replyId }) => {
            await contentService.deleteReply(replyId);
        },
        onSuccess: (data, variables) => {
            // 댓글 목록 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["replies", variables.postId],
            });
            // 게시글 상세 쿼리도 무효화 (댓글 수 업데이트를 위해)
            queryClient.invalidateQueries({
                queryKey: ["post", variables.postId],
            });
        },
    });
}
