/**
 * 게시글 상세 액션 훅
 */

import { Typography } from "@/constants/designTokens";
import { useDeletePost } from "@/hooks/mutations/post";
import { useConfirmModalStore } from "@/store";
import { useRouter } from "expo-router";
import { Alert, Text } from "react-native";

interface UsePostDetailActionsParams {
    postId: number;
    roomId: number;
}

export function usePostDetailActions({
    postId,
    roomId,
}: UsePostDetailActionsParams) {
    const router = useRouter();
    const { show: showConfirmModal } = useConfirmModalStore();
    const deletePostMutation = useDeletePost();

    const handleEditPost = () => {
        router.back();
        router.replace(`/join/${roomId}/post/${postId}/edit` as any);
    };

    const executeDeletePost = () => {
        deletePostMutation.mutate(postId, {
            onSuccess: () => {
                router.back();
                router.replace(`/(tabs)/join/${roomId}?tab=board` as any);
            },
            onError: (err: Error) => {
                Alert.alert(
                    "오류",
                    err.message || "게시글 삭제 중 오류가 발생했습니다."
                );
            },
        });
    };

    const handleDeletePost = () => {
        showConfirmModal({
            content: (
                <Text style={Typography.subtitleLarge}>
                    게시글을 삭제하시겠어요?
                </Text>
            ),
            leftText: "닫기",
            rightText: "삭제하기",
            leftVariant: "line",
            rightVariant: "fill",
            leftColor: "extra",
            rightColor: "primary",
            leftButtonFlex: 1,
            rightButtonFlex: 2,
            onLeftPress: () => {
                // 닫기 버튼 - 아무 동작 없음
            },
            onRightPress: executeDeletePost,
        });
    };

    return {
        handleEditPost,
        handleDeletePost,
    };
}
