/**
 * 게시글 내용 섹션 컴포넌트
 */

import { Avatar } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { resolveSupabaseImageUrl } from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface PostContentSectionProps {
    member?: {
        nickname?: string;
        file_url?: string;
    } | null;
    title: string;
    content: string;
    likeCount: number;
    isLiked: boolean;
    onLikePress: () => void;
}

export function PostContentSection({
    member,
    title,
    content,
    likeCount,
    isLiked,
    onLikePress,
}: PostContentSectionProps) {
    const nickname = member?.nickname || "이름 없음";
    const avatarUrl = member?.file_url
        ? resolveSupabaseImageUrl(member.file_url)
        : undefined;

    return (
        <View style={styles.container}>
            {/* 작성자 정보 */}
            <View style={styles.authorRow}>
                <View style={styles.avatarContainer}>
                    <Avatar imageUri={avatarUrl} size="small" />
                </View>
                <Text style={styles.nickname}>{nickname}</Text>
            </View>

            {/* 게시글 내용 */}
            <View style={styles.postContent}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.content}>{content}</Text>
            </View>

            {/* 좋아요 섹션 */}
            <View style={styles.likeSection}>
                <Text style={styles.likeCountText}>좋아요 {likeCount}</Text>
                <Pressable
                    style={[
                        styles.likeButton,
                        isLiked && styles.likeButtonActive,
                    ]}
                    onPress={onLikePress}
                >
                    <MaterialIcons
                        name={isLiked ? "favorite" : "favorite-border"}
                        size={16}
                        color={
                            isLiked ? Colors.primary[300] : Colors.extra[400]
                        }
                    />
                    <Text
                        style={[
                            styles.likeButtonText,
                            isLiked && styles.likeButtonTextActive,
                        ]}
                    >
                        좋아요
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xxl,
        paddingBottom: Spacing.xxl,
        gap: Spacing.xxxl,
    },
    authorRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.md,
    },
    avatarContainer: {
        width: 32,
        height: 32,
    },
    nickname: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
    },
    postContent: {
        gap: 4,
    },
    title: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
    },
    content: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        lineHeight: 22,
    },
    likeSection: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    likeCountText: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    likeButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.md,
        paddingHorizontal: 19,
        paddingVertical: 11,
        height: 45,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.extra[200],
    },
    likeButtonActive: {
        borderColor: Colors.primary[300],
    },
    likeButtonText: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
    },
    likeButtonTextActive: {
        color: Colors.primary[300],
    },
});
