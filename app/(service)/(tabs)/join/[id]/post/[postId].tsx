import { Header } from "@/components/layout";
import { Avatar } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { useAuth } from "@/context";
import { CommentInput, CommentItem } from "@/feature/post/components";
import { usePostByPostId } from "@/hooks/queries/post";
import { useRepliesByPostId } from "@/hooks/queries/reply";
import {
    resolveSupabaseImageUrl,
    STORAGE_BUCKET_POST_IMAGE,
} from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function PostDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string; postId: string }>();
    const { user } = useAuth();

    const roomId = params.id ? parseInt(params.id, 10) : null;
    const postId = params.postId ? parseInt(params.postId, 10) : null;
    const memberId = user?.id || null;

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
                                            uri: resolveSupabaseImageUrl(
                                                item,
                                                STORAGE_BUCKET_POST_IMAGE
                                            ),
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
                    {replies.map((reply) => (
                        <CommentItem
                            key={reply.id}
                            reply={reply}
                            memberId={memberId}
                            onDelete={(replyId: number) => {
                                // TODO: 댓글 삭제 기능 구현
                                console.log("Delete reply:", replyId);
                            }}
                            onLike={(replyId: number) => {
                                // TODO: 댓글 좋아요 기능 구현
                                console.log("Like reply:", replyId);
                            }}
                        />
                    ))}

                    {/* 댓글 입력 필드 */}
                    <CommentInput
                        value={commentText}
                        onChangeText={setCommentText}
                        onSubmit={() => {
                            // TODO: 댓글 작성 기능 구현
                            console.log("Submit comment:", commentText);
                        }}
                    />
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
        objectFit: "cover",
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
});
