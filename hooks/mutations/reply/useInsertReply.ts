/**
 * 댓글 작성 뮤테이션 훅
 */

import { contentService } from "@/service/content/contentService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export interface InsertReplyParams {
    post_id: number;
    member_id: number;
    content: string;
    file_url?: string[] | null;
}

export function useInsertReply() {
    const queryClient = useQueryClient();

    return useMutation<void, Error, InsertReplyParams>({
        mutationFn: async (params: InsertReplyParams) => {
            await contentService.insertReply({
                post_id: params.post_id,
                member_id: params.member_id,
                content: params.content,
                file_url: params.file_url || null,
            });
        },
        onSuccess: (data, variables) => {
            // 댓글 목록 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["replies", variables.post_id],
            });
            // 게시글 상세 쿼리도 무효화 (댓글 수 업데이트를 위해)
            queryClient.invalidateQueries({
                queryKey: ["post", variables.post_id],
            });
        },
    });
}
