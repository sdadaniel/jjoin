import {
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { usePostsByMemberId, type Post } from "@/hooks/queries/post";
import { useUserStore } from "@/store";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

function formatPostDate(dateString: string): string {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}. ${month}. ${day}`;
}

export function MyPostsSection() {
    const router = useRouter();
    const { user } = useUserStore();
    const { data: posts = [], isLoading } = usePostsByMemberId(user?.id || null);

    const handlePostPress = (post: Post) => {
        // Navigate to post detail
        router.push({
            pathname: "/room/[id]/post/[postId]",
            params: { id: post.room_id, postId: post.id },
        });
    };

    const renderPostItem = ({ item: post, index }: { item: Post; index: number }) => {
        // 좋아요 수 계산
        const likeCount =
            Array.isArray(post.post_likey) && post.post_likey.length > 0
                ? post.post_likey[0].count
                : 0;

        // 댓글 수는 현재 데이터 구조에 없으므로 0으로 표시
        // TODO: reply 데이터 추가 필요
        const commentCount = 0;

        // 그룹명 (room 정보에서 가져오기)
        const groupName = (post as any).room?.name || "그룹명 없음";

        return (
            <View>
                <Pressable
                    style={styles.postItem}
                    onPress={() => handlePostPress(post)}
                >
                    <View style={styles.postContent}>
                        <Text style={styles.postGroupName}>
                            {groupName}
                        </Text>
                        <Text style={styles.postTitle}>
                            {post.title}
                        </Text>
                        <Text style={styles.postText} numberOfLines={1}>
                            {post.content}
                        </Text>
                        <View style={styles.postFooter}>
                            <View style={styles.postStats}>
                                <Ionicons
                                    name="heart-outline"
                                    size={14}
                                    color={Colors.extra[400]}
                                />
                                <Text style={styles.postStatText}>
                                    {likeCount}
                                </Text>
                                <Ionicons
                                    name="chatbubble-outline"
                                    size={14}
                                    color={Colors.extra[400]}
                                />
                                <Text style={styles.postStatText}>
                                    {commentCount}
                                </Text>
                            </View>
                            <Text style={styles.postDate}>
                                {formatPostDate(post.created_at)}
                            </Text>
                        </View>
                    </View>
                </Pressable>
                {index < (posts.length - 1) && (
                    <View style={styles.postDivider} />
                )}
            </View>
        );
    };

    const renderEmpty = () => {
        if (isLoading) {
            return null;
        }
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>아직 작성한 글이 없어요!</Text>
            </View>
        );
    };

    return (
        <View style={styles.postsSection}>
            <Text style={styles.sectionTitle}>내가 쓴 글</Text>
            <View style={styles.postsList}>
                <FlatList
                    data={posts}
                    renderItem={renderPostItem}
                    keyExtractor={(item) => item.id.toString()}
                    ListEmptyComponent={renderEmpty}
                    scrollEnabled={false}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    postsSection: {
        gap: Spacing.md,
    },
    sectionTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[600],
    },
    postsList: {
        backgroundColor: Colors.white,
        borderRadius: 12,
    },
    postItem: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
    },
    postContent: {
        gap: 4,
    },
    postGroupName: {
        ...Typography.caption,
        color: Colors.extra[500],
    },
    postTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
    },
    postText: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        marginTop: 2,
    },
    postFooter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: Spacing.xs,
    },
    postStats: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    postStatText: {
        ...Typography.caption,
        color: Colors.extra[400],
        marginRight: Spacing.sm,
    },
    postDate: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    postDivider: {
        height: 1,
        backgroundColor: Colors.extra[200],
        marginLeft: Spacing.lg,
    },
    emptyContainer: {
        paddingVertical: 30,
        alignItems: "center",
        justifyContent: "center",
    },
    emptyText: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
        textAlign: "center",
    },
});
