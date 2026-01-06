/**
 * 게시글 좋아요 관련 로직 훅
 */

import { useTogglePostLike } from "@/hooks/mutations/post";
import { Alert } from "react-native";

interface UsePostLikeParams {
    postId: number;
    memberId: number | null;
    postLikey?: { count: number }[];
    myCount?: any[];
}

export function usePostLike({
    postId,
    memberId,
    postLikey,
    myCount,
}: UsePostLikeParams) {
    const togglePostLikeMutation = useTogglePostLike();

    const likeCount =
        Array.isArray(postLikey) && postLikey.length > 0
            ? postLikey[0].count
            : 0;
    const isLiked = myCount && myCount.length > 0;

    const handleLikePress = () => {
        if (!memberId) {
            Alert.alert("알림", "로그인이 필요한 기능입니다.");
            return;
        }
        togglePostLikeMutation.mutate({ postId, memberId });
    };

    return {
        likeCount,
        isLiked,
        handleLikePress,
    };
}
