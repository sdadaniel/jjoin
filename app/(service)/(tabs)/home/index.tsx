import { Button, Spacer, Toast } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { useAuthGuard, useCategories } from "@/hooks/common";
import { useRoomsSearch } from "@/hooks/queries/room";
import { InterestJoinsSection, TrendingJoinsSection } from "@/sections/home";
import { formatRegionCodes } from "@/util/regions";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

type Category = {
    id: string;
    name: string;
    icon: "sport" | "outdoor" | "social" | "hobby" | "culture" | "self" | "etc";
};

type JoinItem = {
    id: string;
    category: string;
    title: string;
    description: string;
    location: string;
    status: string;
    image: string | null;
};

// 카테고리 이름과 아이콘 매핑
const categoryIconMap: Record<string, Category["icon"]> = {
    운동: "sport",
    아웃도어: "outdoor",
    사교: "social",
    취미: "hobby",
    문화예술: "culture",
    자기계발: "self",
    기타: "etc",
};

export default function HomeScreen() {
    const [selectedInterest, setSelectedInterest] = useState<string>("전체");
    const [toastVisible, setToastVisible] = useState(false);
    const [toastMessage] = useState("새로운 쪼인 만들기 기능은 곧 연결됩니다.");

    useAuthGuard({ requireAuth: true });
    const { categories: apiCategories } = useCategories();

    // 대분류 기준 카테고리 목록 생성
    const categories = useMemo(() => {
        if (!apiCategories || apiCategories.length === 0) {
            return [];
        }

        // first_depth 값들을 추출하고 중복 제거
        const firstDepths = Array.from(
            new Set(
                apiCategories
                    .map((cat) => cat.first_depth || cat.name)
                    .filter((depth): depth is string => !!depth)
            )
        );

        return firstDepths.map((depth) => ({
            id: depth,
            name: depth,
            icon: categoryIconMap[depth] || "etc",
        })) as Category[];
    }, [apiCategories]);

    // 지금 뜨는 쪼인 조회 (멤버수 순, 최대 5개)
    const { data: trendingRooms, isLoading: isLoadingTrending } =
        useRoomsSearch({
            selectedMainCategory: "all",
            selectedSubCategory: "all",
            limit: 5,
        });

    // 관심사별 쪼인 조회 (멤버수 순, 최대 10개)
    const { data: interestRooms, isLoading: isLoadingInterest } =
        useRoomsSearch({
            selectedMainCategory:
                selectedInterest === "전체" ? "all" : selectedInterest,
            selectedSubCategory: "all",
            limit: 10,
        });

    // Room → JoinItem 변환 헬퍼 함수
    const transformRoomToJoinItem = useCallback(
        (room: any): JoinItem => {
            // category 정보 찾기
            const category = apiCategories?.find(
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
        },
        [apiCategories]
    );

    // Room → JoinItem 변환 (지금 뜨는 쪼인)
    const trendingJoins = useMemo(() => {
        if (!trendingRooms || !apiCategories || apiCategories.length === 0)
            return [];

        return trendingRooms.map(transformRoomToJoinItem);
    }, [trendingRooms, apiCategories, transformRoomToJoinItem]);

    // Room → JoinItem 변환 (관심사별 쪼인)
    const filteredInterestJoins = useMemo(() => {
        if (!interestRooms || !apiCategories || apiCategories.length === 0)
            return [];

        return interestRooms.map(transformRoomToJoinItem);
    }, [interestRooms, apiCategories, transformRoomToJoinItem]);

    const handlePrimaryCTA = () => {
        router.push("/join/create");
    };

    const handleJoinPress = (item: JoinItem) => {
        router.push(`/join/${item.id}`);
    };

    return (
        <View style={styles.screen}>
            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <Pressable onPress={() => router.push("/story")}>
                    <Text>스토리북으로가기</Text>
                </Pressable>
                <View style={styles.banner}>
                    <View style={styles.bannerText}>
                        <Text style={styles.bannerTitle}>
                            찾는 쪼인이 없나요?
                        </Text>
                        <Text style={styles.bannerSubtitle}>
                            지금 바로 만들어봐요
                        </Text>
                    </View>
                    <Button
                        title="쪼인 만들기"
                        size="medium"
                        onPress={handlePrimaryCTA}
                        round
                    />
                </View>
                {/* 지금 뜨는 쪼인 */}
                <TrendingJoinsSection
                    categories={categories}
                    trendingJoins={trendingJoins}
                    onJoinPress={handleJoinPress}
                    loading={isLoadingTrending}
                />
                <Spacer size={Spacing.xl} />

                {/* 관심사별 쪼인 찾기 */}
                <InterestJoinsSection
                    categories={categories}
                    interestJoins={filteredInterestJoins}
                    selectedInterest={selectedInterest}
                    onInterestChange={setSelectedInterest}
                    onJoinPress={handleJoinPress}
                    loading={isLoadingInterest}
                />
                <Spacer size={Spacing.xxxl} />
            </ScrollView>

            <Toast
                message={toastMessage}
                visible={toastVisible}
                onHide={() => setToastVisible(false)}
                duration={2000}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    container: {
        padding: Spacing.lg,
        paddingBottom: Spacing.xxxl * 2,
        gap: Spacing.lg,
    },
    banner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: Colors.primary[100],
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
    },
    bannerText: {
        flex: 1,
        gap: 4,
    },
    bannerTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
    },
    bannerSubtitle: {
        ...Typography.bodyLarge,
        color: Colors.extra[600],
    },
    heroCard: {
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        padding: Spacing.xl,
        gap: Spacing.sm,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
    },
    heroTitle: {
        ...Typography.h2,
        color: Colors.extra[700],
    },
    heroSubtitle: {
        ...Typography.bodyLarge,
        color: Colors.extra[500],
    },
    heroUser: {
        ...Typography.bodyLarge,
        color: Colors.primary[300],
    },
    heroActions: {
        gap: Spacing.sm,
        marginTop: Spacing.md,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    sectionTitle: {
        ...Typography.h3,
        color: Colors.extra[700],
    },
});
