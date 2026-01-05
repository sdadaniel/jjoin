import { Header } from "@/components/layout";
import { Button, FAB } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { MainCategoryTabs, SubCategoryChips } from "@/feature/join/components";
import { useAuthGuard, useCategories } from "@/hooks/common";
import { useRoomsSearch } from "@/hooks/queries/room";
import { useLoadingStore } from "@/store";
import { formatRegionCodes } from "@/util/regions";
import {
    resolveSupabaseImageUrl,
    STORAGE_BUCKET_POST_IMAGE,
} from "@/util/storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

type JoinItem = {
    id: string;
    category: string;
    title: string;
    description: string;
    location: string;
    status: string;
    image: string | null;
};

export default function JoinSearchScreen() {
    useAuthGuard({ requireAuth: true });
    const { categories } = useCategories();
    const setLoading = useLoadingStore((state) => state.setLoading);

    const [selectedMainCategory, setSelectedMainCategory] =
        useState<string>("all");
    const [selectedSubCategory, setSelectedSubCategory] =
        useState<string>("all");

    // API에서 받아온 카테고리를 메인 카테고리(first_depth)로 그룹화
    const mainCategories = useMemo(() => {
        if (!categories || categories.length === 0) {
            return [{ id: "all", name: "전체" }];
        }

        // first_depth 값들을 추출하고 중복 제거
        const firstDepths = Array.from(
            new Set(
                categories
                    .map((cat) => cat.first_depth || cat.name)
                    .filter((depth): depth is string => !!depth)
            )
        );

        return [
            { id: "all", name: "전체" },
            ...firstDepths.map((depth) => ({ id: depth, name: depth })),
        ];
    }, [categories]);

    // 선택한 메인 카테고리의 서브 카테고리(second_depth) 목록
    const currentSubCategories = useMemo(() => {
        if (selectedMainCategory === "all" || !categories) {
            return [{ id: "all", name: "전체" }];
        }

        const subCats = categories
            .filter(
                (cat) => (cat.first_depth || cat.name) === selectedMainCategory
            )
            .map((cat) => ({
                id: cat.id.toString(),
                name: cat.second_depth || cat.name,
            }));

        return [{ id: "all", name: "전체" }, ...subCats];
    }, [selectedMainCategory, categories]);

    // API 호출
    const {
        data: rooms,
        isLoading,
        error,
    } = useRoomsSearch({
        selectedMainCategory,
        selectedSubCategory,
        limit: 100,
    });

    // 글로벌 로딩 상태 업데이트
    useEffect(() => {
        setLoading(isLoading);
        return () => {
            setLoading(false);
        };
    }, [isLoading, setLoading]);

    // Room → JoinItem 변환
    const filteredJoins = useMemo(() => {
        if (!rooms || !categories) return [];

        return rooms.map((room: any) => {
            // category 정보 찾기
            const category = categories.find(
                (cat) => cat.id === room.category_id
            );
            const categoryName = category
                ? `${category.first_depth || ""}•${category.second_depth || ""}`
                : "기타";

            // location 변환
            const location = formatRegionCodes([room.region_code]);

            // status 변환
            const memberCount = room.member_count || 0;
            const maxMembers = room.max_members || 0;
            const status =
                memberCount >= maxMembers
                    ? `${maxMembers}/${maxMembers} 모집완료`
                    : `${memberCount}/${maxMembers} 모집중`;

            // image 변환
            const image =
                room.main_file_url ||
                (room.file_url && room.file_url.length > 0
                    ? room.file_url[0]
                    : null);

            return {
                id: room.id.toString(),
                category: categoryName,
                title: room.name,
                description: room.description || "",
                location: location,
                status: status,
                image: image,
            } as JoinItem;
        });
    }, [rooms, categories]);

    const handleJoinPress = (item: JoinItem) => {
        router.push(`/join/${item.id}`);
    };

    const handleCreateJoin = () => {
        router.push("/join/create");
    };

    return (
        <View style={styles.screen}>
            <View>
                <Header title="쪼인 찾기" onBackPress={() => router.back()} />
                {/* 메인 카테고리 탭바 */}
                <MainCategoryTabs
                    categories={mainCategories}
                    selectedCategoryId={selectedMainCategory}
                    onCategorySelect={(categoryId) => {
                        setSelectedMainCategory(categoryId);
                        setSelectedSubCategory("all");
                    }}
                />

                {/* 서브 카테고리 칩 */}
                {selectedMainCategory !== "all" && (
                    <SubCategoryChips
                        categories={currentSubCategories}
                        selectedCategoryId={selectedSubCategory}
                        onCategorySelect={setSelectedSubCategory}
                    />
                )}

                {/* 플로팅 버튼 */}
            </View>

            {/* 쪼인 리스트 */}
            {error ? (
                <View style={styles.emptyContainer}>
                    <View style={styles.emptyInner}>
                        <Text style={styles.emptyMessage}>
                            오류가 발생했습니다.
                        </Text>
                        <Button
                            title="다시 시도"
                            onPress={() => {
                                // React Query가 자동으로 재시도하므로
                                // 필요시 수동으로 refetch할 수 있습니다
                            }}
                            variant="line"
                            color="extra"
                            size="medium"
                        />
                    </View>
                </View>
            ) : (
                <View style={styles.listContainer}>
                    <FlatList
                        data={filteredJoins}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <JoinCard
                                item={item}
                                onPress={() => handleJoinPress(item)}
                            />
                        )}
                        contentContainerStyle={{ gap: 28, flexGrow: 1 }}
                        ListEmptyComponent={
                            <View style={styles.emptyInner}>
                                <Text style={styles.emptyMessage}>
                                    찾는 쪼인이 없어요!
                                </Text>
                                <Button
                                    title="쪼인 만들기"
                                    onPress={handleCreateJoin}
                                    variant="line"
                                    color="extra"
                                    size="medium"
                                />
                            </View>
                        }
                        showsVerticalScrollIndicator={false}
                    />
                </View>
            )}
            <FAB label="쪼인 만들기" onPress={handleCreateJoin} />
        </View>
    );
}

function JoinCard({ item, onPress }: { item: JoinItem; onPress: () => void }) {
    return (
        <Pressable style={styles.card} onPress={onPress}>
            <View style={styles.cardContent}>
                <View style={styles.cardText}>
                    <Text style={styles.cardCategory}>{item.category}</Text>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                        {item.title}
                    </Text>
                    <Text style={styles.cardDescription} numberOfLines={2}>
                        {item.description}
                    </Text>
                    <View style={styles.cardMeta}>
                        <View style={styles.metaItem}>
                            <Ionicons
                                name="location-outline"
                                size={12}
                                color={Colors.extra[400]}
                            />
                            <Text style={styles.metaText}>{item.location}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Ionicons
                                name="people-outline"
                                size={12}
                                color={Colors.extra[400]}
                            />
                            <Text style={styles.metaText}>{item.status}</Text>
                        </View>
                    </View>
                </View>

                {item.image ? (
                    <Image
                        source={{
                            uri: resolveSupabaseImageUrl(
                                item.image,
                                STORAGE_BUCKET_POST_IMAGE
                            ),
                        }}
                        style={styles.cardImage}
                    />
                ) : (
                    <View style={styles.cardImagePlaceholder}>
                        <Ionicons
                            name="image-outline"
                            size={24}
                            color={Colors.extra[400]}
                        />
                    </View>
                )}
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: {
        backgroundColor: Colors.white,
        flex: 1,
    },
    listContainer: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.sm,
        gap: 28,
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        paddingTop: 100,
        flexGrow: 1,
    },
    emptyInner: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",

        gap: Spacing.lg,
    },
    emptyMessage: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
    },
    card: {
        backgroundColor: Colors.white,
    },
    cardContent: {
        flexDirection: "row",
        gap: Spacing.lg,
    },
    cardText: {
        flex: 1,
        gap: Spacing.xs,
    },
    cardCategory: {
        ...Typography.caption,
        color: Colors.primary[200],
    },
    cardTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
    },
    cardDescription: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        lineHeight: 22,
    },
    cardMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.md,
        marginTop: Spacing.xs,
    },
    metaItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    metaText: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    cardImage: {
        width: 80,
        height: 80,
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.extra[200],
    },
    cardImagePlaceholder: {
        width: 80,
        height: 80,
        borderRadius: BorderRadius.lg,
        backgroundColor: Colors.extra[200],
        alignItems: "center",
        justifyContent: "center",
    },
});
