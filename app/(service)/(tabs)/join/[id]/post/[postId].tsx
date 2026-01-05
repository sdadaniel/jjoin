import { Header } from "@/components/layout";
import { Avatar, ConfirmModal } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { useAuth } from "@/context";
import { MenuModal } from "@/feature/join/components";
import { CommentInput, CommentItem } from "@/feature/post/components";
import { CommentModal } from "@/feature/post/components/CommentModal";
import { useDeletePost, useTogglePostLike } from "@/hooks/mutations/post";
import {
    useDeleteReply,
    useInsertReply,
    useToggleReplyLike,
} from "@/hooks/mutations/reply";
import { usePostByPostId } from "@/hooks/queries/post";
import { useRepliesByPostId } from "@/hooks/queries/reply";
import {
    resolveSupabaseImageUrl,
    STORAGE_BUCKET_POST_IMAGE,
} from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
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

    useEffect(() => {
        if (!postId || !roomId) {
            Alert.alert("알림", "올바르지 않은 접근입니다.", [
                {
                    text: "확인",
                    onPress: () => {
                        router.back();
                    },
                },
            ]);
        }
    }, [postId, roomId, router]);

    if (!postId || !roomId) {
        return null;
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
    const [showMenu, setShowMenu] = useState(false);
    const [showCommentModal, setShowCommentModal] = useState(false);
    const [deleteReplyId, setDeleteReplyId] = useState<number | null>(null);
    const deletePostMutation = useDeletePost();
    const togglePostLikeMutation = useTogglePostLike();
    const insertReplyMutation = useInsertReply();
    const toggleReplyLikeMutation = useToggleReplyLike();
    const deleteReplyMutation = useDeleteReply();

    const handleBackPress = () => {
        router.push(`/(tabs)/join/${roomId}?tab=board` as any);
    };

    const renderBody = () => {
        if (isLoading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={Colors.primary[300]}
                    />
                </View>
            );
        }

        if (error || !post) {
            return (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        게시글을 불러올 수 없습니다.
                    </Text>
                </View>
            );
        }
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
        const isLiked = post.my_count && post.my_count.length > 0;

        // 이미지 URL 배열
        const images = post.file_url || [];
        const hasImages = images.length > 0;

        // 댓글 수
        const commentCount = replies.length;

        const handleImageScroll = (event: any) => {
            const contentOffsetX = event.nativeEvent.contentOffset.x;
            const currentIndex = Math.round(
                contentOffsetX / event.nativeEvent.layoutMeasurement.width
            );
            setCurrentImageIndex(currentIndex);
        };

        const onPressLike = () => {
            if (!memberId) {
                Alert.alert("알림", "로그인이 필요한 기능입니다.");
                return;
            }
            togglePostLikeMutation.mutate({ postId, memberId });
        };

        return (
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
                            onPress={onPressLike}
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
                                setDeleteReplyId(replyId);
                            }}
                            onLike={(replyId: number) => {
                                if (!memberId) {
                                    Alert.alert(
                                        "알림",
                                        "로그인이 필요한 기능입니다."
                                    );
                                    return;
                                }
                                toggleReplyLikeMutation.mutate({
                                    replyId,
                                    memberId,
                                    postId,
                                });
                            }}
                        />
                    ))}

                    {/* 댓글 입력 필드 */}
                    <CommentInput
                        onPress={() => {
                            if (memberId) {
                                setShowCommentModal(true);
                            } else {
                                Alert.alert(
                                    "알림",
                                    "로그인이 필요한 기능입니다."
                                );
                            }
                        }}
                        placeholder="댓글을 작성해보세요"
                    />
                </View>
            </ScrollView>
        );
    };

    const isPostAuthor = post && memberId === post.member_id;

    const handleEditPost = () => {
        router.push(`/join/${roomId}/post/${postId}/edit` as any);
    };

    const executeDeletePost = () => {
        deletePostMutation.mutate(postId, {
            onSuccess: () => {
                router.push(`/(tabs)/join/${roomId}?tab=board` as any);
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
        Alert.alert("게시글 삭제", "게시글을 삭제하시겠습니까?", [
            {
                text: "취소",
                style: "cancel",
            },
            {
                text: "삭제",
                style: "destructive",
                onPress: executeDeletePost,
            },
        ]);
    };

    return (
        <>
            <Header
                title="게시글"
                onBackPress={handleBackPress}
                rightSection={
                    isPostAuthor ? (
                        <Pressable
                            style={styles.moreButton}
                            onPress={() => setShowMenu(true)}
                        >
                            <MaterialIcons
                                name="more-vert"
                                size={24}
                                color={Colors.extra[600]}
                            />
                        </Pressable>
                    ) : undefined
                }
            />
            {renderBody()}
            <MenuModal
                visible={showMenu}
                onClose={() => setShowMenu(false)}
                menuItems={[
                    {
                        label: "게시글 수정",
                        onPress: handleEditPost,
                    },
                    {
                        label: "게시글 삭제",
                        onPress: handleDeletePost,
                    },
                ]}
            />
            <CommentModal
                visible={showCommentModal}
                onClose={() => setShowCommentModal(false)}
                onSubmit={(content: string) => {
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
                                    err.message ||
                                        "댓글 작성 중 오류가 발생했습니다."
                                );
                            },
                        }
                    );
                }}
                loading={insertReplyMutation.isPending}
            />
            <ConfirmModal
                visible={deleteReplyId !== null}
                onClose={() => setDeleteReplyId(null)}
                onConfirm={() => {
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
                                        err.message ||
                                            "댓글 삭제 중 오류가 발생했습니다."
                                    );
                                },
                            }
                        );
                    }
                }}
                content={
                    <Text style={styles.deleteModalText}>
                        댓글을 삭제하시겠습니까?
                    </Text>
                }
                confirmText="삭제"
                cancelText="취소"
                confirmVariant="fill"
                cancelVariant="fill"
                confirmColor="primary"
                cancelColor="extra"
            />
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
    deleteModalText: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        textAlign: "center",
        lineHeight: 22,
    },
});
