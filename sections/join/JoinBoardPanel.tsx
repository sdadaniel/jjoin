import { Colors, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import type { Post } from "@/hooks/queries/post";
import { usePostsByRoomId } from "@/hooks/queries/post";
import { useLoadingStore } from "@/store";
import { useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import {
    FlatList,
    ListRenderItem,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { PostItem } from "./PostItem";

interface JoinBoardPanelProps {
    roomId: number;
}

/**
 * 빈 상태 컴포넌트
 */
function EmptyState() {
    return (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>아직 게시글이 없어요!</Text>
        </View>
    );
}

export default function JoinBoardPanel({ roomId }: JoinBoardPanelProps) {
    const { user } = useAuth();
    const memberId = user?.id || null;
    const setLoading = useLoadingStore((state) => state.setLoading);
    const router = useRouter();

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
        usePostsByRoomId(roomId, memberId);

    // 글로벌 로딩 상태 관리
    useEffect(() => {
        setLoading(isLoading);
        return () => {
            setLoading(false);
        };
    }, [isLoading, setLoading]);

    // 모든 페이지의 게시글을 하나의 배열로 합치기
    const posts = useMemo(() => {
        return data?.pages.flat() || [];
    }, [data]);

    // 공지 게시글만 필터링 (헤더 표시용)
    const noticePosts = useMemo(() => {
        return posts.filter(
            (post) => post.notice_yn === true || post.notice_yn === "Y"
        );
    }, [posts]);

    const renderItem: ListRenderItem<Post> = ({ item }) => (
        <PostItem post={item} />
    );

    const handleEndReached = () => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    };

    const handleNoticePress = (post: Post) => {
        router.push(`/(tabs)/join/${post.room_id}/post/${post.id}` as any);
    };

    // 공지 게시글 섹션 컴포넌트
    const NoticeSection = () => {
        if (noticePosts.length === 0) {
            return null;
        }

        return (
            <View style={styles.noticeSection}>
                {noticePosts.map((post) => (
                    <Pressable
                        key={post.id}
                        style={styles.noticeChip}
                        onPress={() => handleNoticePress(post)}
                    >
                        <Text style={styles.noticeChipText} numberOfLines={1}>
                            {post.title}
                        </Text>
                    </Pressable>
                ))}
            </View>
        );
    };

    if (isLoading) {
        return null; // 글로벌 로딩 인디케이터가 표시됨
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={posts}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                onEndReached={handleEndReached}
                onEndReachedThreshold={0.5}
                ListHeaderComponent={<NoticeSection />}
                ListEmptyComponent={<EmptyState />}
                ListFooterComponent={
                    isFetchingNextPage ? (
                        <View style={styles.footerLoader}>
                            <Text style={styles.loadingText}>로딩 중...</Text>
                        </View>
                    ) : null
                }
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
        overflow: "visible",
        position: "relative",
    },
    listContainer: {
        paddingBottom: 100,
    },
    noticeSection: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 12,
        gap: 8,
        backgroundColor: Colors.white,
    },
    noticeChip: {
        backgroundColor: Colors.extra[100],
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: Colors.extra[200],
    },
    noticeChipText: {
        ...Typography.bodyMedium,
        color: Colors.extra[700],
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 120,
        paddingBottom: 100,
        paddingHorizontal: 20,
    },
    emptyText: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
        textAlign: "center",
    },
    footerLoader: {
        paddingVertical: 20,
        alignItems: "center",
    },
    loadingText: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
    },
});
