import { Colors, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { StyleSheet, Text, View } from "react-native";

export interface JoinInfoSectionProps {
    room: {
        name: string;
        description?: string;
    };
    categoryName?: string;
    location: string;
    recruitmentStatus: string;
    isRecruiting: boolean;
}

export default function JoinInfoSection({
    room,
    categoryName,
    location,
    recruitmentStatus,
    isRecruiting,
}: JoinInfoSectionProps) {
    return (
        <View style={styles.infoSection}>
            {/* 카테고리 */}
            {categoryName && (
                <Text style={styles.category}>{categoryName}</Text>
            )}

            {/* 제목 */}
            <Text style={styles.title}>{room.name}</Text>

            {/* 위치 및 모집 정보 */}
            <View style={styles.metaInfo}>
                <View style={styles.metaItem}>
                    <MaterialIcons
                        name="location-on"
                        size={12}
                        color={Colors.extra[400]}
                    />
                    <Text style={styles.metaText}>{location}</Text>
                </View>
                <View style={styles.metaItem}>
                    <MaterialIcons
                        name="people"
                        size={12}
                        color={Colors.extra[400]}
                    />
                    <Text style={styles.metaText}>
                        {recruitmentStatus} {isRecruiting ? "모집중" : ""}
                    </Text>
                </View>
            </View>

            {/* 설명 */}
            {room.description && (
                <Text style={styles.description}>{room.description}</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    infoSection: {
        paddingTop: 24,
        paddingBottom: 24,
        paddingHorizontal: 20,
        gap: 9,
    },
    category: {
        ...Typography.caption,
        color: Colors.primary[200],
    },
    title: {
        ...Typography.h2,
        color: Colors.extra[700],
    },
    metaInfo: {
        flexDirection: "row",
        gap: 12,
        alignItems: "center",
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
    description: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        lineHeight: 22,
        paddingTop: 15,
    },
});
