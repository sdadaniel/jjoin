import { Avatar } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import type { Post } from "@/hooks/queries/post";
import {
    resolveSupabaseImageUrl,
    STORAGE_BUCKET_POST_IMAGE,
} from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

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

interface PostItemProps {
    post: Post;
}

export const PostItem = ({ post }: PostItemProps) => {
    const router = useRouter();
    const member = post.member;
    const nickname = member?.nickname || "이름 없음";
    const avatarUrl = member?.file_url
        ? resolveSupabaseImageUrl(member.file_url)
        : undefined;

    // 좋아요 수 계산 (post_likey는 [{ count: number }] 형태)
    const likeCount =
        Array.isArray(post.post_likey) && post.post_likey.length > 0
            ? post.post_likey[0].count
            : 0;
    // 댓글 수는 reply 테이블에서 가져와야 하지만, 현재 데이터 구조에는 없음
    const commentCount = 0; // TODO: reply 데이터 추가 필요

    // 이미지 URL 배열
    const images = post.file_url || [];
    const hasImages = images.length > 0;
    const firstImage = hasImages ? images[0] : null;

    const handlePress = () => {
        router.push(`/(tabs)/join/${post.room_id}/post/${post.id}` as any);
    };

    return (
        <Pressable style={styles.postItem} onPress={handlePress}>
            {/* 작성자 정보 */}
            <View style={styles.authorRow}>
                <View style={styles.avatarContainer}>
                    <Avatar imageUri={avatarUrl} size="small" />
                </View>
                <Text style={styles.nickname}>{nickname}</Text>
            </View>

            {/* 게시글 내용 */}
            <View style={styles.contentSection}>
                <Text style={styles.title} numberOfLines={1}>
                    {post.title}
                </Text>
                <Text style={styles.content} numberOfLines={2}>
                    {post.content}
                </Text>

                {/* 이미지 */}
                {hasImages && firstImage && (
                    <View style={styles.imageContainer}>
                        <Image
                            source={{
                                uri: resolveSupabaseImageUrl(
                                    firstImage,
                                    STORAGE_BUCKET_POST_IMAGE
                                ),
                            }}
                            style={styles.image}
                            resizeMode="cover"
                        />
                        {images.length > 1 && (
                            <View style={styles.imageCountBadge}>
                                <Text style={styles.imageCountText}>
                                    1/{images.length}
                                </Text>
                            </View>
                        )}
                    </View>
                )}
            </View>

            {/* 하단 정보 (댓글, 좋아요, 날짜) */}
            <View style={styles.footerRow}>
                <View style={styles.interactionRow}>
                    <View style={styles.interactionItem}>
                        <MaterialIcons
                            name="comment"
                            size={12}
                            color={Colors.extra[400]}
                        />
                        <Text style={styles.interactionText}>
                            {commentCount}
                        </Text>
                    </View>
                    <View style={styles.interactionItem}>
                        <MaterialIcons
                            name="favorite"
                            size={12}
                            color={Colors.extra[400]}
                        />
                        <Text style={styles.interactionText}>{likeCount}</Text>
                    </View>
                </View>
                <Text style={styles.dateText}>
                    {formatPostDate(post.created_at)}
                </Text>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    postItem: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.extra[200],
        paddingHorizontal: 20,
        paddingVertical: 24,
        gap: 20,
    },
    authorRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    avatarContainer: {
        width: 32,
        height: 32,
    },
    nickname: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
    },
    contentSection: {
        gap: 12,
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
    imageContainer: {
        height: 195,
        borderRadius: 8,
        overflow: "hidden",
        position: "relative",
    },
    image: {
        width: "100%",
        height: "100%",
    },
    imageCountBadge: {
        position: "absolute",
        bottom: 20,
        right: 20,
        backgroundColor: Colors.extra[700],
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 100,
    },
    imageCountText: {
        ...Typography.bodyMedium,
        color: Colors.extra[200],
    },
    footerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 9,
    },
    interactionRow: {
        flexDirection: "row",
        gap: 12,
        flex: 1,
    },
    interactionItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    interactionText: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
    },
    dateText: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
    },
});
