/**
 * 게시글 댓글 섹션 컴포넌트
 */

import { CommentInput, CommentItem } from "@/feature/post/components";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View } from "react-native";

interface Reply {
    id: number;
    [key: string]: any;
}

interface PostCommentsSectionProps {
    replies: Reply[];
    memberId: number | null;
    onCommentInputPress: () => void;
    onReplyDelete: (replyId: number) => void;
    onReplyLike: (replyId: number) => void;
}

export function PostCommentsSection({
    replies,
    memberId,
    onCommentInputPress,
    onReplyDelete,
    onReplyLike,
}: PostCommentsSectionProps) {
    const commentCount = replies.length;

    return (
        <View style={styles.container}>
            <Text style={styles.header}>댓글 {commentCount}</Text>

            {/* 댓글 목록 */}
            {replies.map((reply) => (
                <CommentItem
                    key={reply.id}
                    reply={reply}
                    memberId={memberId}
                    onDelete={onReplyDelete}
                    onLike={onReplyLike}
                />
            ))}

            {/* 댓글 입력 필드 */}
            <CommentInput
                onPress={onCommentInputPress}
                placeholder="댓글을 작성해보세요"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xxl,
        paddingBottom: Spacing.xxxl,
        gap: Spacing.xxxl,
    },
    header: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
});
