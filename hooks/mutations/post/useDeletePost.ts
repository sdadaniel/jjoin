/**
 * 게시글 삭제 뮤테이션 훅
 */

import { contentService } from "@/service/content/contentService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeletePost() {
    const queryClient = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: async (postId: number) => {
            await contentService.deletePostById(postId);
        },
        onSuccess: (data, postId) => {
            // 게시글 상세 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["post", postId],
            });
            // 게시글 목록 쿼리 다시 가져오기
            queryClient.refetchQueries({
                queryKey: ["posts"],
            });
        },
    });
}
