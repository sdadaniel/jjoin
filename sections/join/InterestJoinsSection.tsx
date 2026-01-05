import { Chip } from "@/components/ui";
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
import {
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
    image: string | null;
};

export interface InterestJoinsSectionProps {
    categories: Category[];
    interestJoins: JoinItem[];
    selectedInterest: string;
    onInterestChange: (interest: string) => void;
    onJoinPress: (item: JoinItem) => void;
}

export function InterestJoinsSection({
    categories,
    interestJoins,
    selectedInterest,
    onInterestChange,
    onJoinPress,
}: InterestJoinsSectionProps) {
    return (
        <>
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
                        onPress={() => onInterestChange(chip)}
                    />
                ))}
            </ScrollView>
            <View style={styles.cardStack}>
                {interestJoins.map((item) => (
                    <PressableCard
                        key={item.id}
                        item={item}
                        onPress={() => onJoinPress(item)}
                    />
                ))}
            </View>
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
    chipRow: {
        gap: Spacing.sm,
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
