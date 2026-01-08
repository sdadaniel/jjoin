import { Button, Spacer } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import { JoinCard } from "@/feature/join/components/JoinCard";
import { useCategories } from "@/hooks/common";
import { useRoomByMemberId } from "@/hooks/queries/room";
import { useLoadingStore } from "@/store";
import { formatRegionCodes } from "@/util/regions";
import { useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

export default function JoinedJoinsPanel() {
    const router = useRouter();

    const { user } = useAuth();
    const { categories } = useCategories();
    const setLoading = useLoadingStore((state) => state.setLoading);

    const { data, isLoading } = useRoomByMemberId(user?.id);

    // 글로벌 로딩 상태 관리
    useEffect(() => {
        setLoading(isLoading);
        return () => {
            setLoading(false);
        };
    }, [isLoading, setLoading]);

    // 데이터 변환: [{ room: {...} }] 형태를 JoinCard에 맞는 형태로 변환
    // 가입한 쪼인만 필터링 (room.member_id !== user?.id)
    const transformedData = useMemo(() => {
        if (!data || !Array.isArray(data)) {
            return [];
        }

        return data
            .map((item) => {
                const room = item.room;
                if (!room) return null;

                // 카테고리 이름 찾기
                const category = categories?.find(
                    (cat) => cat.id === room.category_id
                );
                const categoryName = category
                    ? category.second_depth
                        ? `${category.first_depth} • ${category.second_depth}`
                        : category.first_depth || category.name || ""
                    : "";

                // 지역 이름 변환
                const location = formatRegionCodes([room.region_code]);

                // 모집 상태
                const currentMembers = room.member_count || 0;
                const recruitmentStatus = `${currentMembers}/${room.max_members}명`;
                const isRecruiting = currentMembers < room.max_members;

                return {
                    id: room.id,
                    category: categoryName,
                    title: room.name,
                    description: room.description,
                    location: location,
                    recruitmentStatus: recruitmentStatus,
                    isRecruiting: isRecruiting,
                    imageUrl: room.main_file_url || room.file_url?.[0],
                    isOperator: false, // 가입한 쪼인이므로 운영자가 아님
                };
            })
            .filter((item) => item !== null);
    }, [data, categories]);

    const renderItem = ({ item }: { item: any }) => (
        <>
            <JoinCard
                category={item.category}
                title={item.title}
                description={item.description}
                location={item.location}
                recruitmentStatus={item.recruitmentStatus}
                isRecruiting={item.isRecruiting}
                imageUrl={item.imageUrl}
                isOperator={item.isOperator}
                onPress={() => {
                    router.push(`/join/${item.id}?tab=joined`);
                }}
            />
        </>
    );

    if (isLoading) {
        return <></>;
    }

    return (
        <FlatList
            data={transformedData}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            contentContainerStyle={
                transformedData?.length === 0
                    ? styles.emptyContainer
                    : styles.listContainer
            }
            ListEmptyComponent={
                <View style={styles.emptyInner}>
                    <Text style={styles.emptyMessage}>
                        아직 가입된 쪼인이 없어요!
                    </Text>
                    <Button
                        title="쪼인 찾기"
                        onPress={() => {
                            router.push("/home");
                        }}
                        variant="line"
                        color="extra"
                        size="medium"
                    />
                </View>
            }
            ListFooterComponent={<Spacer size={200} />}
            showsVerticalScrollIndicator={false}
        />
    );
}

const styles = StyleSheet.create({
    listContainer: {
        paddingVertical: 8,
    },
    emptyContainer: {
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 100,
        minHeight: "100%",
    },
    emptyInner: {
        alignItems: "center",
        gap: 16,
    },
    emptyMessage: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
    },
});
