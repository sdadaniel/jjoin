import {
    BottomTabBar,
    BottomTabKey,
    CategoryIcon,
    Chip,
    Button as JJButton,
    Spacer,
    Toast,
} from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useUserStore } from "@/store";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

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
    image: any;
};

const categories: Category[] = [
    { id: "sport", name: "운동", icon: "sport" },
    { id: "outdoor", name: "아웃도어", icon: "outdoor" },
    { id: "social", name: "사교", icon: "social" },
    { id: "hobby", name: "취미", icon: "hobby" },
    { id: "culture", name: "문화예술", icon: "culture" },
    { id: "self", name: "자기계발", icon: "self" },
    { id: "etc", name: "기타", icon: "etc" },
];

const trendingJoins: JoinItem[] = [
    {
        id: "1",
        category: "사교•맛집탐방",
        title: "분위기 맛집 브런치 탐방 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는 모임입니다.",
        location: "서울•종로구",
        status: "1/100 모집중",
        image: require("@/assets/login/03e05f8f5eaf6a4cace5a8e0285ff04a01883891.png"),
    },
    {
        id: "2",
        category: "운동•러닝",
        title: "저녁 한강러닝 쪼인",
        description: "퇴근 후 러닝 하실 분 모집합니다. 지역은 서울 어쩌구",
        location: "서울•영등포구",
        status: "300/300 모집완료",
        image: require("@/assets/login/0f93eb6ac39fd6f4e2b0c2885a2f813c2beadccd.png"),
    },
    {
        id: "3",
        category: "자기계발•독서",
        title: "[밀리의서재 구독] 독서 쪼인",
        description: "밀리의 서재 구독하시는 분들중, 독서 함께 하실",
        location: "서울•강남구",
        status: "1/100 모집중",
        image: require("@/assets/login/273627943f5a339aa0e90994246572e9e18fc6fd.png"),
    },
    {
        id: "4",
        category: "운동•요가",
        title: "[서울] 요가 명상 쪼인",
        description: "힘든 현생 벗어나서 요가 명상에 하실 분들 모집합",
        location: "서울•서대문구",
        status: "1/100 모집중",
        image: require("@/assets/login/77bed3abe3253a3841cdcb6c154b0be62281303d.png"),
    },
    {
        id: "5",
        category: "사교•카페탐방",
        title: "카페 브런치 탐방 하실분 쪼인",
        description: "맛따라 길따라 분위기 맛집을 찾는 모임입니다.",
        location: "서울•종로구",
        status: "1/100 모집중",
        image: require("@/assets/login/81d056558f79b8e1ab9dc6511c25855b5a85452d.png"),
    },
];

const interestJoins: JoinItem[] = [
    {
        id: "6",
        category: "운동•러닝",
        title: "[한강] 저녁 러닝",
        description: "일단 뛰고 보는 사람 환영",
        location: "서울•영등포구",
        status: "10/100 모집중",
        image: require("@/assets/login/da67a2d9d8458e60c859dc2c9435f5ffc0f94354.png"),
    },
    {
        id: "7",
        category: "사교•맛집탐방",
        title: "[용산] 분위기 맛집 탐방",
        description: "분위기 좋은 맛집을 찾아요",
        location: "서울•용산구",
        status: "50/100 모집중",
        image: require("@/assets/login/107185e60d24ce2c078af42697c809fb2aa0f737.png"),
    },
    {
        id: "8",
        category: "취미•사진",
        title: "[취미] 잡지 촬영 체험",
        description: "촬영을 좋아하는 사람들의 모임",
        location: "서울•마포구",
        status: "5/50 모집중",
        image: require("@/assets/login/2f235c60c56696e41fa5f2d4e8f1ec1643815e5e.png"),
    },
];

export default function HomeScreen() {
    const router = useRouter();
    const { user } = useUserStore();
    const [selectedInterest, setSelectedInterest] = useState<string>("전체");
    const [toastVisible, setToastVisible] = useState(false);
    const [toastMessage, setToastMessage] = useState(
        "새로운 쪼인 만들기 기능은 곧 연결됩니다."
    );

    useAuthGuard({ requireAuth: true });

    const filteredInterestJoins = useMemo(() => {
        if (selectedInterest === "전체") return interestJoins;
        return interestJoins.filter((join) =>
            join.category.includes(selectedInterest)
        );
    }, [selectedInterest]);

    const handlePrimaryCTA = () => {
        router.push("/story");
    };

    const handleSecondaryCTA = () => {
        setToastMessage("새로운 쪼인 만들기 기능은 곧 연결됩니다.");
        setToastVisible(true);
    };

    const handleJoinPress = (item: JoinItem) => {
        Alert.alert("쪼인 보기", `${item.title} 상세는 곧 연결됩니다.`);
    };

    const handleTabPress = (tab: BottomTabKey) => {
        switch (tab) {
            case "explore":
                router.replace("/");
                break;
            case "join":
                setToastMessage("내 쪼인은 곧 연결됩니다.");
                setToastVisible(true);
                break;
            case "profile":
                router.push("/user/profile");
                break;
            default:
                break;
        }
    };

    return (
        <View style={styles.screen}>
            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <Text>{JSON.stringify(user)}</Text>
                <View style={styles.heroCard}>
                    <Text style={styles.heroTitle}>
                        요즘 뭐가 핫한지 모르겠어?{"\n"}쪼인에서 확인해봐!
                    </Text>
                    <Text style={styles.heroSubtitle}>
                        관심 분야 등 다양한 모임을 지금 만나보세요
                    </Text>
                    {user?.displayName && (
                        <Text style={styles.heroUser}>
                            {user.displayName}님
                        </Text>
                    )}
                    <View style={styles.heroActions}>
                        <JJButton
                            title="지금 모집 중인 쪼인 보기"
                            variant="fill"
                            color="primary"
                            size="large"
                            onPress={handlePrimaryCTA}
                        />
                        <JJButton
                            title="새로운 쪼인 만들기"
                            variant="line"
                            color="primary"
                            size="medium"
                            onPress={handleSecondaryCTA}
                        />
                    </View>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>지금 뜨는 쪼인</Text>
                    <View style={styles.sectionMore}>
                        <Text style={styles.sectionMoreText}>더보기</Text>
                        <Ionicons
                            name="chevron-forward-outline"
                            size={18}
                            color={Colors.extra[600]}
                        />
                    </View>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryRow}
                >
                    {categories.map((category) => (
                        <View key={category.id} style={styles.categoryItem}>
                            <View style={styles.categoryIconBox}>
                                <CategoryIcon
                                    name={category.icon}
                                    size={60}
                                    disabled={
                                        category.id === "etc" ||
                                        category.id === "self"
                                    }
                                />
                            </View>
                            <Text style={styles.categoryLabel}>
                                {category.name}
                            </Text>
                        </View>
                    ))}
                </ScrollView>

                <View style={styles.cardStack}>
                    {trendingJoins.map((item) => (
                        <PressableCard
                            key={item.id}
                            item={item}
                            onPress={() => handleJoinPress(item)}
                        />
                    ))}
                </View>

                <Spacer size={Spacing.xl} />

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>관심사별 쪼인 찾기</Text>
                </View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                >
                    {["전체", ...categories.map((c) => c.name)].map((chip) => (
                        <Chip
                            key={chip}
                            label={chip}
                            selected={selectedInterest === chip}
                            variant="single"
                            style="fill"
                            onPress={() => setSelectedInterest(chip)}
                        />
                    ))}
                </ScrollView>

                <View style={styles.cardStack}>
                    {filteredInterestJoins.map((item) => (
                        <PressableCard
                            key={item.id}
                            item={item}
                            onPress={() => handleJoinPress(item)}
                        />
                    ))}
                </View>

                <Spacer size={Spacing.xxxl} />
            </ScrollView>

            <BottomTabBar activeTab="explore" onTabPress={handleTabPress} />

            <Toast
                message={toastMessage}
                visible={toastVisible}
                onHide={() => setToastVisible(false)}
                duration={2000}
            />
        </View>
    );
}
function PressableCard({
    item,
    onPress,
}: {
    item: JoinItem;
    onPress: () => void;
}) {
    return (
        <Pressable style={styles.card} onPress={onPress}>
            <View style={styles.cardText}>
                <Text style={styles.cardCategory}>{item.category}</Text>
                <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                </Text>
                <Text style={styles.cardDescription} numberOfLines={1}>
                    {item.description}
                </Text>
                <View style={styles.cardMeta}>
                    <View style={styles.metaItem}>
                        <Ionicons
                            name="location-outline"
                            size={14}
                            color={Colors.extra[500]}
                        />
                        <Text style={styles.metaText}>{item.location}</Text>
                    </View>
                    <View style={styles.metaItem}>
                        <Ionicons
                            name="people-outline"
                            size={14}
                            color={Colors.extra[500]}
                        />
                        <Text style={styles.metaText}>{item.status}</Text>
                    </View>
                </View>
            </View>
            <Image source={item.image} style={styles.cardImage} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.extra[100],
    },
    container: {
        padding: Spacing.lg,
        paddingBottom: Spacing.xxxl * 2,
        gap: Spacing.lg,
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
    sectionMore: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    sectionMoreText: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
    },
    categoryRow: {
        paddingVertical: Spacing.sm,
        gap: Spacing.md,
    },
    categoryItem: {
        alignItems: "center",
        gap: Spacing.xs,
    },
    categoryIconBox: {
        width: 60,
        height: 60,
        borderRadius: BorderRadius.md,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },
    categoryLabel: {
        ...Typography.caption,
        color: Colors.extra[600],
    },
    cardStack: {
        gap: Spacing.md,
    },
    card: {
        flexDirection: "row",
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        alignItems: "center",
        gap: Spacing.md,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
    },
    cardText: {
        flex: 1,
        gap: 4,
    },
    cardCategory: {
        ...Typography.caption,
        color: Colors.extra[500],
    },
    cardTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
    },
    cardDescription: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
    },
    cardMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
        marginTop: Spacing.xs,
    },
    metaItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    metaText: {
        ...Typography.caption,
        color: Colors.extra[500],
    },
    cardImage: {
        width: 80,
        height: 80,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.extra[200],
    },
    chipRow: {
        gap: Spacing.sm,
    },
});
