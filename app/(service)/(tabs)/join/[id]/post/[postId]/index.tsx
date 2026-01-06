import { Header } from "@/components/layout";
import { Colors, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import { MenuModal } from "@/feature/join/components";
import { CommentModal, PostDetailBody } from "@/feature/post/components";
import {
    usePostAuthor,
    usePostComments,
    usePostDetailActions,
    usePostDetailMenu,
    usePostDetailParams,
} from "@/feature/post/hooks";
import { usePostByPostId } from "@/hooks/queries/post";
import { useConfirmModalStore } from "@/store";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function PostDetailScreen() {
    const params = useLocalSearchParams<{ id: string; postId: string }>();
    const { user } = useAuth();

    const roomId = params.id ? parseInt(params.id, 10) : null;
    const postId = params.postId ? parseInt(params.postId, 10) : null;
    const memberId = user?.id || null;

    const { isValid } = usePostDetailParams({ postId, roomId });

    if (!isValid) {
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
                    postId={postId!}
                    roomId={roomId!}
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
    const { show: showConfirmModal } = useConfirmModalStore();
    const { data: post, isLoading, error } = usePostByPostId(postId, memberId);
    const [showMenu, setShowMenu] = useState(false);

    const isPostAuthor = usePostAuthor({ post, memberId });

    const { handleEditPost, handleDeletePost } = usePostDetailActions({
        postId,
        roomId,
    });

    const menuItems = usePostDetailMenu({
        isPostAuthor: !!isPostAuthor,
        onEdit: handleEditPost,
        onDelete: handleDeletePost,
    });

    const {
        showCommentModal,
        setShowCommentModal,
        deleteReplyId,
        setDeleteReplyId,
        handleCommentSubmit,
        handleDeleteReplyConfirm,
        isSubmitting,
    } = usePostComments({ postId, memberId });

    // 댓글 삭제 확인 모달 표시
    useEffect(() => {
        if (deleteReplyId !== null) {
            showConfirmModal({
                content: (
                    <Text style={styles.deleteModalText}>
                        댓글을 삭제하시겠습니까?
                    </Text>
                ),
                leftText: "삭제하기",
                rightText: "취소",
                leftVariant: "fill",
                rightVariant: "fill",
                leftButtonFlex: 2,
                rightButtonFlex: 1,
                leftColor: "primary",
                rightColor: "extra",
                onLeftPress: handleDeleteReplyConfirm,
                onRightPress: () => setDeleteReplyId(null),
            });
        }
    }, [
        deleteReplyId,
        showConfirmModal,
        handleDeleteReplyConfirm,
        setDeleteReplyId,
    ]);

    const handleBackPress = () => {
        router.back();
    };

    if (isLoading) {
        return (
            <>
                <Header title="게시글" onBackPress={handleBackPress} />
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
                <Header title="게시글" onBackPress={handleBackPress} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        게시글을 불러올 수 없습니다.
                    </Text>
                </View>
            </>
        );
    }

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
            <PostDetailBody post={post} postId={postId} memberId={memberId} />
            <MenuModal
                visible={showMenu}
                onClose={() => setShowMenu(false)}
                menuItems={menuItems}
            />
            <CommentModal
                visible={showCommentModal}
                onClose={() => setShowCommentModal(false)}
                onSubmit={handleCommentSubmit}
                loading={isSubmitting}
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
    deleteModalText: {
        ...Typography.subtitleLarge,
    },
});
