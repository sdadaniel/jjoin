/**
 * 사용자 ID로 게시글 목록을 조회하는 React Query 훅
 */

import { contentService } from "@/service/content/contentService";
import { useQuery } from "@tanstack/react-query";
import type { Post } from "./usePostsByRoomId";

const MAX_POSTS = 5;

export function usePostsByMemberId(memberId: number | null) {
    return useQuery<Post[]>({
        queryKey: ["posts", "member", memberId],
        queryFn: async () => {
            if (!memberId) {
                return [];
            }

            const posts = await contentService.findPostsByMemberId(
                memberId,
                MAX_POSTS
            );

            return posts || [];
        },
        enabled: !!memberId,
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });
}
