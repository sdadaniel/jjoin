import { Button } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { JoinCard } from "@/feature/join/components/JoinCard";
import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, View } from "react-native";

export default function CreatedJoinsPanel() {
    const router = useRouter();
    const hasData = false;
    const joins = hasData ? DUMMY_JOINS : [];

    const renderItem = ({ item }: { item: (typeof DUMMY_JOINS)[number] }) => (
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
                console.log("쪼인 상세:", item.id);
            }}
        />
    );

    return (
        <FlatList
            data={joins}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={
                joins.length === 0
                    ? styles.emptyContainer
                    : styles.listContainer
            }
            ListEmptyComponent={
                <View style={styles.emptyInner}>
                    <Text style={styles.emptyMessage}>
                        내가 만든 쪼인이 없어요!
                    </Text>
                    <Button
                        title="쪼인 만들기"
                        onPress={() => {
                            router.push("/join/create");
                        }}
                        variant="line"
                        color="extra"
                        size="medium"
                    />
                </View>
            }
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

// 더미 데이터
const DUMMY_JOINS = [
    {
        id: "1",
        category: "사교·맛집탐방",
        title: "분위기 맛집 브런치 탐방 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=200",
        isOperator: true,
    },
    {
        id: "2",
        category: "운동·러닝",
        title: "저녁 한강러닝 쪼인",
        description: "퇴근 후 러닝 하실 분 모집합니다. 지역은...",
        location: "서울·영등포구",
        recruitmentStatus: "300/300 모집완료",
        isRecruiting: false,
        imageUrl:
            "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=200",
        isOperator: true,
    },
    {
        id: "3",
        category: "운동·요가",
        title: "[서울] 요가 명상 쪼인",
        description: "힘든 현생 벗어나서 요가 명상에하실 분들...",
        location: "서울·대문구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=200",
        isOperator: true,
    },
    {
        id: "4",
        category: "사교·카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200",
        isOperator: true,
    },
    {
        id: "4",
        category: "사교·카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200",
        isOperator: true,
    },
    {
        id: "4",
        category: "사교·카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200",
        isOperator: true,
    },
    {
        id: "4",
        category: "사교·카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200",
        isOperator: true,
    },
    {
        id: "4",
        category: "사교·카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200",
        isOperator: true,
    },
    {
        id: "4",
        category: "사교·카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200",
        isOperator: true,
    },
    {
        id: "4",
        category: "사교·카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200",
        isOperator: true,
    },
    {
        id: "4",
        category: "사교·카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는...",
        location: "서울·종로구",
        recruitmentStatus: "1/100 모집중",
        isRecruiting: true,
        imageUrl:
            "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200",
        isOperator: true,
    },
];
