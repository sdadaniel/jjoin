import { Avatar } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import type { Reply } from "@/hooks/queries/reply";
import { resolveSupabaseImageUrl } from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

/**
 * 날짜를 "YYYY. M. D" 형식으로 포맷팅
 */
function formatPostDate(dateString: string): string {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}. ${month}. ${day}`;
}

interface CommentItemProps {
    reply: Reply;
    memberId: number | null;
    onDelete?: (replyId: number) => void;
    onLike?: (replyId: number) => void;
}

export function CommentItem({
    reply,
    memberId,
    onDelete,
    onLike,
}: CommentItemProps) {
    const replyMember = reply.member;
    const replyNickname = replyMember?.nickname || "이름 없음";
    const replyAvatarUrl = replyMember?.file_url
        ? resolveSupabaseImageUrl(replyMember.file_url)
        : undefined;
    // 좋아요 수 계산 (reply_likey는 [{ count: number }] 형태)
    const replyLikeCount =
        Array.isArray(reply.reply_likey) && reply.reply_likey.length > 0
            ? reply.reply_likey[0].count
            : 0;
    const isReplyLiked = reply.my_count && reply.my_count.length > 0;
    const isReplyAuthor = memberId === reply.member_id;

    return (
        <View style={styles.commentItem}>
            <View style={styles.avatarContainer}>
                <Avatar imageUri={replyAvatarUrl} size="small" />
            </View>
            <View style={styles.commentContent}>
                <View style={styles.commentHeaderRow}>
                    <Text style={styles.commentNickname}>{replyNickname}</Text>
                    {isReplyAuthor && (
                        <Pressable
                            style={styles.deleteButton}
                            onPress={() => onDelete?.(reply.id)}
                        >
                            <MaterialIcons
                                name="close"
                                size={20}
                                color={Colors.extra[400]}
                            />
                        </Pressable>
                    )}
                </View>
                <Text style={styles.commentText}>{reply.content}</Text>
                <View style={styles.commentFooter}>
                    <Pressable
                        style={styles.commentLikeButton}
                        onPress={() => onLike?.(reply.id)}
                    >
                        <MaterialIcons
                            name={isReplyLiked ? "favorite" : "favorite-border"}
                            size={12}
                            color={
                                isReplyLiked
                                    ? Colors.primary[300]
                                    : Colors.extra[400]
                            }
                        />
                        <Text style={styles.commentLikeText}>
                            {replyLikeCount}
                        </Text>
                    </Pressable>
                    <Text style={styles.commentDate}>
                        {formatPostDate(reply.created_at)}
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    commentItem: {
        flexDirection: "row",
        gap: Spacing.md,
    },
    avatarContainer: {
        width: 32,
        height: 32,
    },
    commentContent: {
        flex: 1,
        gap: Spacing.lg,
    },
    commentHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: Spacing.sm,
    },
    commentNickname: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
    },
    deleteButton: {
        width: 20,
        height: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    commentText: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        lineHeight: 22,
    },
    commentFooter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: Spacing.lg,
    },
    commentLikeButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: Spacing.md,
        paddingVertical: 9,
        height: 35,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.extra[200],
    },
    commentLikeText: {
        ...Typography.caption,
        color: Colors.extra[400],
        lineHeight: 16,
    },
    commentDate: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
});
