/**
 * 게시글 삭제 뮤테이션 훅
 */

import { ContentService } from "@/service/content/contentService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const contentService = new ContentService();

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
            // 게시글 목록 쿼리도 무효화 (roomId는 쿼리 키에서 추출 불가하므로 모든 posts 쿼리 무효화)
            queryClient.invalidateQueries({
                queryKey: ["posts"],
            });
        },
    });
}
