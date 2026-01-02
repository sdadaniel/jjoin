/**
 * 게시글 수정 뮤테이션 훅
 */

import { ContentService } from "@/service/content/contentService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const contentService = new ContentService();

export interface UpdatePostParams {
    id: number;
    title: string;
    content: string;
    file_url: string[];
    notice_yn: boolean;
}

export function useUpdatePost() {
    const queryClient = useQueryClient();

    return useMutation<void, Error, UpdatePostParams>({
        mutationFn: async (params: UpdatePostParams) => {
            await contentService.updatePostById({
                id: params.id,
                title: params.title,
                content: params.content,
                file_url: params.file_url,
                notice_yn: params.notice_yn ? "Y" : "N",
            });
        },
        onSuccess: (data, variables) => {
            // 게시글 상세 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["post", variables.id],
            });
            // 게시글 목록 쿼리도 무효화
            queryClient.invalidateQueries({
                queryKey: ["posts"],
            });
        },
    });
}
