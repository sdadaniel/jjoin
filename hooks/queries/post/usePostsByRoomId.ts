/**
 * 방 ID로 게시글 목록을 조회하는 React Query 훅 (무한 스크롤)
 */

import { ContentService } from "@/service/content/contentService";
import { useInfiniteQuery } from "@tanstack/react-query";

const POSTS_PER_PAGE = 10;

const contentService = new ContentService();

export interface Post {
    id: number;
    room_id: number;
    member_id: number;
    title: string;
    content: string;
    file_url: string[] | null;
    notice_yn: string | boolean;
    created_at: string;
    updated_at: string | null;
    deleted_at: string | null;
    member?: {
        id: number;
        uuid?: string;
        gender?: string;
        file_url?: string;
        nickname: string;
        birth_date?: string;
        created_at?: string;
        introduction?: string;
        meeting_form?: string;
        meeting_frequency?: string;
        meeting_atmosphere?: string;
    };
    post_likey?: Array<{ count: number }>;
    my_count?: {
        id: number;
        member_id: number;
        post_id: number;
    }[];
}

export function usePostsByRoomId(
    roomId: number | null,
    memberId: number | null
) {
    return useInfiniteQuery<Post[]>({
        queryKey: ["posts", "room", roomId, memberId],
        queryFn: async ({ pageParam = 0 }) => {
            if (!roomId || !memberId) {
                return [];
            }
            console.log("usePostsByRoomId");

            const page = pageParam as number;
            const posts = await contentService.findPostByRoomId(
                roomId,
                memberId,
                page,
                POSTS_PER_PAGE
            );

            return posts || [];
        },
        getNextPageParam: (lastPage, allPages) => {
            // 마지막 페이지의 길이가 POSTS_PER_PAGE보다 작으면 더 이상 없음
            if (lastPage.length < POSTS_PER_PAGE) {
                return undefined;
            }
            // 다음 페이지 번호 반환 (현재 페이지 번호 + 1)
            return allPages.length;
        },
        initialPageParam: 0,
        enabled: !!roomId && !!memberId,
        staleTime: 1000 * 60 * 5, // 5분간 캐시 유지
    });
}
