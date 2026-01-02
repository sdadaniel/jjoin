/**
 * 게시글 작성 뮤테이션 훅
 */

import { ContentService } from "@/service/content/contentService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const contentService = new ContentService();

export interface InsertPostParams {
    room_id: number;
    member_id: number;
    title: string;
    content: string;
    file_url: string[];
    notice_yn: boolean;
}

export function useInsertPost() {
    const queryClient = useQueryClient();

    return useMutation<void, Error, InsertPostParams>({
        mutationFn: async (params: InsertPostParams) => {
            await contentService.insertPost({
                room_id: params.room_id,
                member_id: params.member_id,
                title: params.title,
                content: params.content,
                file_url: params.file_url,
                notice_yn: params.notice_yn ? "Y" : "N",
            });
        },
        onSuccess: (data, variables) => {
            // 게시글 목록 쿼리 무효화
            queryClient.invalidateQueries({
                queryKey: ["posts", "room", variables.room_id],
            });
        },
    });
}

