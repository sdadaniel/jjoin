/**
 * 게시글 댓글 관련 로직 훅
 */

import {
    useDeleteReply,
    useInsertReply,
    useToggleReplyLike,
} from "@/hooks/mutations/reply";
import { useRepliesByPostId } from "@/hooks/queries/reply";
import { useState } from "react";
import { Alert } from "react-native";

interface UsePostCommentsParams {
    postId: number;
    memberId: number | null;
}

export function usePostComments({ postId, memberId }: UsePostCommentsParams) {
    const { data: replies = [] } = useRepliesByPostId(postId, memberId);
    const [showCommentModal, setShowCommentModal] = useState(false);
    const [deleteReplyId, setDeleteReplyId] = useState<number | null>(null);

    const insertReplyMutation = useInsertReply();
    const toggleReplyLikeMutation = useToggleReplyLike();
    const deleteReplyMutation = useDeleteReply();

    const commentCount = replies.length;

    const handleCommentInputPress = () => {
        if (memberId) {
            setShowCommentModal(true);
        } else {
            Alert.alert("알림", "로그인이 필요한 기능입니다.");
        }
    };

    const handleCommentSubmit = (content: string) => {
        if (!memberId) {
            Alert.alert("알림", "로그인이 필요한 기능입니다.");
            return;
        }

        insertReplyMutation.mutate(
            {
                post_id: postId,
                member_id: memberId,
                content,
            },
            {
                onSuccess: () => {
                    setShowCommentModal(false);
                },
                onError: (err: Error) => {
                    Alert.alert(
                        "오류",
                        err.message || "댓글 작성 중 오류가 발생했습니다."
                    );
                },
            }
        );
    };

    const handleReplyDelete = (replyId: number) => {
        setDeleteReplyId(replyId);
    };

    const handleReplyLike = (replyId: number) => {
        if (!memberId) {
            Alert.alert("알림", "로그인이 필요한 기능입니다.");
            return;
        }
        toggleReplyLikeMutation.mutate({
            replyId,
            memberId,
            postId,
        });
    };

    const handleDeleteReplyConfirm = () => {
        if (deleteReplyId !== null) {
            deleteReplyMutation.mutate(
                {
                    replyId: deleteReplyId,
                    postId,
                },
                {
                    onSuccess: () => {
                        setDeleteReplyId(null);
                    },
                    onError: (err: Error) => {
                        Alert.alert(
                            "오류",
                            err.message || "댓글 삭제 중 오류가 발생했습니다."
                        );
                    },
                }
            );
        }
    };

    return {
        replies,
        commentCount,
        showCommentModal,
        setShowCommentModal,
        deleteReplyId,
        setDeleteReplyId,
        handleCommentInputPress,
        handleCommentSubmit,
        handleReplyDelete,
        handleReplyLike,
        handleDeleteReplyConfirm,
        isSubmitting: insertReplyMutation.isPending,
    };
}
