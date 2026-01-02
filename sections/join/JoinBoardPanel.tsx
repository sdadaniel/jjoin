import { Colors, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import type { Post } from "@/hooks/queries/post";
import { usePostsByRoomId } from "@/hooks/queries/post";
import { useLoadingStore } from "@/store";
import { useEffect, useMemo } from "react";
import { FlatList, ListRenderItem, StyleSheet, Text, View } from "react-native";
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

    const renderItem: ListRenderItem<Post> = ({ item }) => (
        <PostItem post={item} />
    );

    const handleEndReached = () => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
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
