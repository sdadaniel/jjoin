import { CategoryIcon } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import {
    resolveSupabaseImageUrl,
    STORAGE_BUCKET_POST_IMAGE,
} from "@/util/storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import {
    Animated,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { InnerPadding } from "./InnerPadding";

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

export interface TrendingJoinsSectionProps {
    categories: Category[];
    trendingJoins: JoinItem[];
    onJoinPress: (item: JoinItem) => void;
    loading?: boolean;
}

export function TrendingJoinsSection({
    categories,
    trendingJoins,
    onJoinPress,
    loading = false,
}: TrendingJoinsSectionProps) {
    if (loading) {
        return (
            <InnerPadding>
                <View style={styles.sectionHeader}>
                    <SkeletonBox width={120} height={24} />
                    <SkeletonBox width={60} height={20} />
                </View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryRow}
                >
                    {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                        <View key={i} style={styles.categoryItem}>
                            <SkeletonBox
                                width={60}
                                height={60}
                                borderRadius={BorderRadius.md}
                            />
                            <SkeletonBox width={40} height={14} />
                        </View>
                    ))}
                </ScrollView>
                <View style={styles.cardStack}>
                    {[1, 2, 3].map((i) => (
                        <SkeletonCard key={i} />
                    ))}
                </View>
            </InnerPadding>
        );
    }

    return (
        <>
            <InnerPadding>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>지금 뜨는 쪼인</Text>
                    <Pressable
                        onPress={() => router.push("/join/search")}
                        style={styles.sectionMore}
                    >
                        <Text style={styles.sectionMoreText}>더보기</Text>
                        <Ionicons
                            name="chevron-forward-outline"
                            size={18}
                            color={Colors.extra[600]}
                        />
                    </Pressable>
                </View>
            </InnerPadding>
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
            <InnerPadding>
                <View style={styles.cardStack}>
                    {trendingJoins.map((item) => (
                        <PressableCard
                            key={item.id}
                            item={item}
                            onPress={() => onJoinPress(item)}
                        />
                    ))}
                </View>
            </InnerPadding>
        </>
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
            {item.image && typeof item.image === "string" ? (
                <Image
                    source={{
                        uri:
                            resolveSupabaseImageUrl(
                                item.image,
                                STORAGE_BUCKET_POST_IMAGE
                            ) || "",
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
        </Pressable>
    );
}

const styles = StyleSheet.create({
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
        paddingHorizontal: Spacing.lg,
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
    cardImagePlaceholder: {
        width: 80,
        height: 80,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.extra[200],
        alignItems: "center",
        justifyContent: "center",
    },
});

function SkeletonBox({
    width,
    height,
    borderRadius = 4,
}: {
    width: number;
    height: number;
    borderRadius?: number;
}) {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(animatedValue, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, [animatedValue]);

    const opacity = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    return (
        <Animated.View
            style={[
                {
                    width,
                    height,
                    borderRadius,
                    backgroundColor: Colors.extra[300],
                    opacity,
                },
            ]}
        />
    );
}

function SkeletonCard() {
    return (
        <View style={styles.card}>
            <View style={styles.cardText}>
                <SkeletonBox width={60} height={14} />
                <SkeletonBox width={200} height={20} />
                <SkeletonBox width={150} height={16} />
                <View style={styles.cardMeta}>
                    <SkeletonBox width={80} height={14} />
                    <SkeletonBox width={80} height={14} />
                </View>
            </View>
            <SkeletonBox
                width={80}
                height={80}
                borderRadius={BorderRadius.md}
            />
        </View>
    );
}
