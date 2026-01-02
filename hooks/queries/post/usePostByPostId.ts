/**
 * 게시글 ID로 단일 게시글을 조회하는 React Query 훅
 */

import { ContentService } from "@/service/content/contentService";
import { useQuery } from "@tanstack/react-query";
import type { Post } from "./usePostsByRoomId";

const contentService = new ContentService();

export function usePostByPostId(postId: number | null, memberId: number | null) {
    return useQuery<Post>({
        queryKey: ["post", postId, memberId],
        queryFn: async () => {
            if (!postId || !memberId) {
                throw new Error("postId와 memberId가 필요합니다.");
            }
            const post = await contentService.getPostById(postId, memberId);
            return post;
        },
        enabled: !!postId && !!memberId,
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });
}

