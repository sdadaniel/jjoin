import { Header } from "@/components/layout";
import { Avatar } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { useAuth } from "@/context";
import { usePostByPostId } from "@/hooks/queries/post";
import { useRepliesByPostId } from "@/hooks/queries/reply";
import { resolveSupabaseImageUrl } from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const SCREEN_WIDTH = Dimensions.get("window").width;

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

export default function PostDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string; postId: string }>();
    const { user } = useAuth();

    const roomId = params.id ? parseInt(params.id, 10) : null;
    const postId = params.postId ? parseInt(params.postId, 10) : null;
    const memberId = user?.id || null;

    // Router stack 확인용
    const navigation = useNavigation();

    useEffect(() => {
        const state = navigation.getState();
        const canGoBack = navigation.canGoBack();

        console.log("=== Router Stack Info ===");
        console.log("Can go back:", canGoBack);
        console.log("Navigation state:", JSON.stringify(state, null, 2));
        console.log(
            "Routes:",
            state?.routes?.map((route) => ({
                name: route.name,
                key: route.key,
                params: route.params,
            }))
        );
        console.log("Current index:", state?.index);
        console.log("========================");

        // Alert로도 확인 가능 (원하면 주석 해제)
        // Alert.alert("Stack Info", `Can go back: ${canGoBack}\nRoutes: ${state?.routes?.length || 0}`);
    }, [navigation]);

    if (!postId || !roomId) {
        return (
            <View style={styles.container}>
                <Header
                    title="게시글"
                    onBackPress={() => {
                        if (roomId) {
                            router.push(
                                `/(tabs)/join/${roomId}?tab=board` as any
                            );
                        } else {
                            router.back();
                        }
                    }}
                />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>게시글 ID가 없습니다.</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Suspense
                fallback={
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator
                            size="large"
                            color={Colors.primary[300]}
                        />
                    </View>
                }
            >
                <PostDetailContent
                    postId={postId}
                    roomId={roomId}
                    memberId={memberId}
                />
            </Suspense>
        </View>
    );
}

function PostDetailContent({
    postId,
    roomId,
    memberId,
}: {
    postId: number;
    roomId: number;
    memberId: number | null;
}) {
    const router = useRouter();
    const { data: post, isLoading, error } = usePostByPostId(postId, memberId);
    const { data: replies = [] } = useRepliesByPostId(postId, memberId);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [commentText, setCommentText] = useState("");

    if (isLoading) {
        return (
            <>
                <Header
                    title="게시글"
                    onBackPress={() =>
                        router.push(`/(tabs)/join/${roomId}?tab=board` as any)
                    }
                />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={Colors.primary[300]}
                    />
                </View>
            </>
        );
    }

    if (error || !post) {
        return (
            <>
                <Header
                    title="게시글"
                    onBackPress={() =>
                        router.push(`/(tabs)/join/${roomId}?tab=board` as any)
                    }
                />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        게시글을 불러올 수 없습니다.
                    </Text>
                </View>
            </>
        );
    }

    const member = post.member;
    const nickname = member?.nickname || "이름 없음";
    const avatarUrl = member?.file_url
        ? resolveSupabaseImageUrl(member.file_url)
        : undefined;

    // 좋아요 수 계산
    const likeCount = Array.isArray(post.post_likey)
        ? post.post_likey.length
        : 0;
    const isLiked = post.my_count && post.my_count.length > 0;

    // 이미지 URL 배열
    const images = post.file_url || [];
    const hasImages = images.length > 0;

    // 댓글 수
    const commentCount = replies.length;

    // 게시글 작성자인지 확인
    const isPostAuthor = memberId === post.member_id;

    const handleImageScroll = (event: any) => {
        const contentOffsetX = event.nativeEvent.contentOffset.x;
        const currentIndex = Math.round(
            contentOffsetX / event.nativeEvent.layoutMeasurement.width
        );
        setCurrentImageIndex(currentIndex);
    };

    return (
        <>
            {/* Header */}
            <View style={styles.header}>
                <Pressable
                    onPress={() =>
                        router.push(`/(tabs)/join/${roomId}?tab=board` as any)
                    }
                    style={styles.backButton}
                >
                    <MaterialIcons
                        name="arrow-back-ios"
                        size={24}
                        color={Colors.extra[700]}
                    />
                </Pressable>
                {isPostAuthor && (
                    <Pressable style={styles.moreButton}>
                        <MaterialIcons
                            name="more-vert"
                            size={24}
                            color={Colors.extra[600]}
                        />
                    </Pressable>
                )}
                {!isPostAuthor && <View style={styles.moreButton} />}
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* 이미지 캐러셀 */}
                {hasImages && (
                    <View style={styles.imageCarouselContainer}>
                        <FlatList
                            data={images}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onScroll={handleImageScroll}
                            scrollEventThrottle={16}
                            keyExtractor={(item, index) => `${item}-${index}`}
                            renderItem={({ item }) => (
                                <View style={styles.imageItem}>
                                    <Image
                                        source={{
                                            uri: resolveSupabaseImageUrl(item),
                                        }}
                                        style={styles.carouselImage}
                                        resizeMode="cover"
                                    />
                                </View>
                            )}
                        />
                        {images.length > 1 && (
                            <View style={styles.imageIndicator}>
                                <Text style={styles.imageIndicatorText}>
                                    {currentImageIndex + 1}/{images.length}
                                </Text>
                            </View>
                        )}
                    </View>
                )}

                {/* 작성자 정보 및 게시글 내용 */}
                <View style={styles.contentSection}>
                    {/* 작성자 정보 */}
                    <View style={styles.authorRow}>
                        <View style={styles.avatarContainer}>
                            <Avatar imageUri={avatarUrl} size="small" />
                        </View>
                        <Text style={styles.nickname}>{nickname}</Text>
                    </View>

                    {/* 게시글 내용 */}
                    <View style={styles.postContent}>
                        <Text style={styles.title}>{post.title}</Text>
                        <Text style={styles.content}>{post.content}</Text>
                    </View>

                    {/* 좋아요 섹션 */}
                    <View style={styles.likeSection}>
                        <Text style={styles.likeCountText}>
                            좋아요 {likeCount}
                        </Text>
                        <Pressable
                            style={[
                                styles.likeButton,
                                isLiked && styles.likeButtonActive,
                            ]}
                        >
                            <MaterialIcons
                                name={isLiked ? "favorite" : "favorite-border"}
                                size={16}
                                color={
                                    isLiked
                                        ? Colors.primary[300]
                                        : Colors.extra[400]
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

                {/* 구분선 */}
                <View style={styles.divider} />

                {/* 댓글 섹션 */}
                <View style={styles.commentsSection}>
                    <Text style={styles.commentHeader}>
                        댓글 {commentCount}
                    </Text>

                    {/* 댓글 목록 */}
                    {replies.map((reply) => {
                        const replyMember = reply.member;
                        const replyNickname =
                            replyMember?.nickname || "이름 없음";
                        const replyAvatarUrl = replyMember?.file_url
                            ? resolveSupabaseImageUrl(replyMember.file_url)
                            : undefined;
                        const replyLikeCount = Array.isArray(reply.reply_likey)
                            ? reply.reply_likey.length
                            : 0;
                        const isReplyLiked =
                            reply.my_count && reply.my_count.length > 0;
                        const isReplyAuthor = memberId === reply.member_id;

                        return (
                            <View key={reply.id} style={styles.commentItem}>
                                <View style={styles.avatarContainer}>
                                    <Avatar
                                        imageUri={replyAvatarUrl}
                                        size="small"
                                    />
                                </View>
                                <View style={styles.commentContent}>
                                    <View style={styles.commentHeaderRow}>
                                        <Text style={styles.commentNickname}>
                                            {replyNickname}
                                        </Text>
                                        {isReplyAuthor && (
                                            <Pressable
                                                style={styles.deleteButton}
                                            >
                                                <MaterialIcons
                                                    name="close"
                                                    size={20}
                                                    color={Colors.extra[400]}
                                                />
                                            </Pressable>
                                        )}
                                    </View>
                                    <Text style={styles.commentText}>
                                        {reply.content}
                                    </Text>
                                    <View style={styles.commentFooter}>
                                        <Pressable
                                            style={styles.commentLikeButton}
                                        >
                                            <MaterialIcons
                                                name={
                                                    isReplyLiked
                                                        ? "favorite"
                                                        : "favorite-border"
                                                }
                                                size={12}
                                                color={
                                                    isReplyLiked
                                                        ? Colors.primary[300]
                                                        : Colors.extra[400]
                                                }
                                            />
                                            <Text
                                                style={styles.commentLikeText}
                                            >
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
                    })}

                    {/* 댓글 입력 필드 */}
                    <View style={styles.commentInputContainer}>
                        <View style={styles.commentInputWrapper}>
                            <TextInput
                                placeholder="댓글을 작성해보세요"
                                placeholderTextColor={Colors.extra[400]}
                                value={commentText}
                                onChangeText={setCommentText}
                                style={styles.commentInput}
                                multiline={false}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    errorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    errorText: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
    },
    header: {
        height: 54,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: Spacing.xl,
        backgroundColor: Colors.white,
    },
    backButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    moreButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: Spacing.xxl,
    },
    imageCarouselContainer: {
        height: 215,
        position: "relative",
    },
    imageItem: {
        width: SCREEN_WIDTH,
        height: 215,
    },
    carouselImage: {
        width: "100%",
        height: "100%",
    },
    imageIndicator: {
        position: "absolute",
        bottom: Spacing.xl,
        right: Spacing.xl,
        backgroundColor: Colors.extra[700],
        paddingHorizontal: Spacing.md,
        paddingVertical: 4,
        borderRadius: 100,
    },
    imageIndicatorText: {
        ...Typography.bodyMedium,
        color: Colors.extra[200],
    },
    contentSection: {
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
        borderRadius: BorderRadius.md,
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
    divider: {
        height: 4,
        backgroundColor: Colors.extra[100],
    },
    commentsSection: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xxl,
        paddingBottom: Spacing.xxxl,
        gap: Spacing.xxxl,
    },
    commentHeader: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    commentItem: {
        flexDirection: "row",
        gap: Spacing.md,
    },
    commentContent: {
        flex: 1,
        gap: Spacing.lg,
    },
    commentHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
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
    commentInputContainer: {
        gap: Spacing.sm,
    },
    commentInputWrapper: {
        backgroundColor: Colors.extra[100],
        borderWidth: 1,
        borderColor: Colors.extra[200],
        borderRadius: BorderRadius.sm,
        paddingHorizontal: Spacing.lg,
        height: 52,
        justifyContent: "center",
    },
    commentInput: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
        padding: 0,
        margin: 0,
    },
});
