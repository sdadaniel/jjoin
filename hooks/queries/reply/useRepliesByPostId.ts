/**
 * 게시글 ID로 댓글 목록을 조회하는 React Query 훅
 */

import { ContentService } from "@/service/content/contentService";
import { useQuery } from "@tanstack/react-query";

const contentService = new ContentService();

export interface Reply {
    id: number;
    post_id: number;
    member_id: number;
    content: string;
    file_url: string[] | null;
    created_at: string;
    updated_at: string | null;
    deleted_at: string | null;
    member?: {
        id: number;
        nickname: string;
        file_url: string;
    };
    reply_likey?: {
        id: number;
        member_id: number;
        reply_id: number;
    }[];
    my_count?: {
        id: number;
        member_id: number;
        reply_id: number;
    }[];
}

export function useRepliesByPostId(postId: number | null, memberId: number | null) {
    return useQuery<Reply[]>({
        queryKey: ["replies", postId, memberId],
        queryFn: async () => {
            if (!postId || memberId === null) {
                throw new Error("postId와 memberId가 필요합니다.");
            }
            const replies = await contentService.findReplyByBId(postId, memberId);
            return replies || [];
        },
        enabled: !!postId && memberId !== null,
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });
}

