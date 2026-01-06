/**
 * 게시글 상세 본문 컴포넌트
 */

import { Colors, Spacing, Typography } from "@/constants/designTokens";
import {
    PostCommentsSection,
    PostContentSection,
    PostImageCarousel,
} from "@/feature/post/components";
import {
    usePostComments,
    usePostImageCarousel,
    usePostLike,
} from "@/feature/post/hooks";
import { ScrollView, StyleSheet, Text, View } from "react-native";

interface PostDetailBodyProps {
    post: {
        title: string;
        content: string;
        file_url?: string[] | null;
        post_likey?: Array<{ count: number }>;
        my_count?: Array<any>;
        member?: {
            nickname?: string;
            file_url?: string;
        } | null;
    };
    postId: number;
    memberId: number | null;
}

export function PostDetailBody({
    post,
    postId,
    memberId,
}: PostDetailBodyProps) {
    const images = post.file_url || [];

    const { currentImageIndex, hasImages, handleImageScroll, screenWidth } =
        usePostImageCarousel({ images });

    const { likeCount, isLiked, handleLikePress } = usePostLike({
        postId,
        memberId,
        postLikey: post.post_likey,
        myCount: post.my_count,
    });

    const {
        replies,
        handleCommentInputPress,
        handleReplyDelete,
        handleReplyLike,
    } = usePostComments({ postId, memberId });

    return (
        <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            {/* 이미지 캐러셀 */}
            {hasImages && (
                <PostImageCarousel
                    images={images}
                    currentIndex={currentImageIndex}
                    screenWidth={screenWidth}
                    onScroll={handleImageScroll}
                />
            )}

            {/* 작성자 정보 및 게시글 내용 */}
            <PostContentSection
                member={post.member}
                title={post.title}
                content={post.content}
                likeCount={likeCount}
                isLiked={isLiked}
                onLikePress={handleLikePress}
            />

            {/* 구분선 */}
            <View style={styles.divider} />

            {/* 댓글 섹션 */}
            <PostCommentsSection
                replies={replies}
                memberId={memberId}
                onCommentInputPress={handleCommentInputPress}
                onReplyDelete={handleReplyDelete}
                onReplyLike={handleReplyLike}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: Spacing.xxl,
    },
    divider: {
        height: 4,
        backgroundColor: Colors.extra[100],
    },
});
