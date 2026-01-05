import { Chip } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import {
    EmptyJoinState,
    JoinItemCard,
} from "@/feature/join/components";
import { JoinItem } from "@/feature/join/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useMemo, useRef } from "react";
import {
    Animated,
    FlatList,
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

export interface InterestJoinsSectionProps {
    categories: Category[];
    interestJoins: JoinItem[];
    selectedInterest: string;
    onInterestChange: (interest: string) => void;
    onJoinPress: (item: JoinItem) => void;
    loading?: boolean;
}

export function InterestJoinsSection({
    categories,
    interestJoins,
    selectedInterest,
    onInterestChange,
    onJoinPress,
    loading = false,
}: InterestJoinsSectionProps) {
    const chipLabels = useMemo(
        () => ["전체", ...categories.map((c) => c.name)],
        [categories]
    );

    const handleCreateJoin = () => {
        router.push("/join/create");
    };

    if (loading) {
        return (
            <InnerPadding>
                <View style={styles.sectionHeader}>
                    <SkeletonBox width={140} height={24} />
                </View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                >
                    {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                        <SkeletonBox
                            key={i}
                            width={60}
                            height={32}
                            borderRadius={BorderRadius.md}
                        />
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
                    <Text style={styles.sectionTitle}>관심사별 쪼인 찾기</Text>
                </View>
            </InnerPadding>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
            >
                {chipLabels.map((chip) => (
                    <Chip
                        key={chip}
                        label={chip}
                        selected={selectedInterest === chip}
                        variant="single"
                        onPress={() => onInterestChange(chip)}
                    />
                ))}
            </ScrollView>
            <InnerPadding>
                <FlatList
                    data={interestJoins}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <JoinItemCard
                            item={item}
                            onPress={() => onJoinPress(item)}
                        />
                    )}
                    scrollEnabled={false}
                    contentContainerStyle={styles.cardStack}
                    ListEmptyComponent={
                        <EmptyJoinState
                            message="아직 생성된 쪼인이 없어요! \n 직접 쪼인을 만들어볼까요?"
                            buttonTitle="쪼인 만들기"
                            onPress={handleCreateJoin}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            </InnerPadding>
        </>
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
    chipRow: {
        gap: Spacing.sm,
        paddingHorizontal: Spacing.lg,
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
    cardMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
        marginTop: Spacing.xs,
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
