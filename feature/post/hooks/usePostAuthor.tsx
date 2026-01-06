/**
 * 게시글 작성자 확인 훅
 */

interface UsePostAuthorParams {
    post:
        | {
              member_id?: number;
          }
        | null
        | undefined;
    memberId: number | null;
}

export function usePostAuthor({
    post,
    memberId,
}: UsePostAuthorParams): boolean {
    return !!(post && memberId === post.member_id);
}
