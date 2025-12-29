/**
 * 쪼인 카드 아이템 컴포넌트
 */

import { Colors, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

export interface JoinCardProps {
    category: string;
    title: string;
    description: string;
    location: string;
    recruitmentStatus: string;
    isRecruiting: boolean;
    imageUrl?: string;
    isOperator?: boolean;
    onPress?: () => void;
}

export function JoinCard({
    category,
    title,
    description,
    location,
    recruitmentStatus,
    isRecruiting,
    imageUrl,
    isOperator = false,
    onPress,
}: JoinCardProps) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.container,
                pressed && styles.pressed,
            ]}
        >
            <View style={styles.content}>
                <View style={styles.textContainer}>
                    <Text style={styles.category}>{category}</Text>
                    <Text style={styles.title} numberOfLines={1}>
                        {title}
                    </Text>
                    <Text style={styles.description} numberOfLines={2}>
                        {description}
                    </Text>
                    <View style={styles.details}>
                        <View style={styles.detailItem}>
                            <MaterialIcons
                                name="location-on"
                                size={14}
                                color={Colors.extra[400]}
                            />
                            <Text style={styles.detailText}>{location}</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <MaterialIcons
                                name="people"
                                size={14}
                                color={Colors.extra[400]}
                            />
                            <Text
                                style={[
                                    styles.detailText,
                                    !isRecruiting && styles.detailTextComplete,
                                ]}
                            >
                                {recruitmentStatus}
                            </Text>
                        </View>
                    </View>
                </View>
                <View style={styles.imageContainer}>
                    {imageUrl ? (
                        <Image
                            source={{ uri: imageUrl }}
                            style={styles.image}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={styles.imagePlaceholder} />
                    )}
                    {isOperator && (
                        <View style={styles.operatorBadge}>
                            <Text style={styles.operatorText}>운영자</Text>
                        </View>
                    )}
                </View>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.white,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: Colors.extra[200],
    },
    pressed: {
        opacity: 0.8,
    },
    content: {
        flexDirection: "row",
        gap: 12,
    },
    textContainer: {
        flex: 1,
        gap: 4,
    },
    category: {
        ...Typography.caption,
        color: Colors.primary[300],
        marginBottom: 2,
    },
    title: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        marginBottom: 4,
    },
    description: {
        ...Typography.bodySmall,
        color: Colors.extra[500],
        marginBottom: 8,
    },
    details: {
        flexDirection: "row",
        gap: 12,
        alignItems: "center",
    },
    detailItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    detailText: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    detailTextComplete: {
        color: Colors.extra[500],
    },
    imageContainer: {
        position: "relative",
        width: 80,
        height: 80,
    },
    image: {
        width: "100%",
        height: "100%",
        borderRadius: 8,
    },
    imagePlaceholder: {
        width: "100%",
        height: "100%",
        borderRadius: 8,
        backgroundColor: Colors.extra[200],
    },
    operatorBadge: {
        position: "absolute",
        top: 4,
        right: 4,
        backgroundColor: Colors.primary[300],
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    operatorText: {
        ...Typography.caption,
        color: Colors.white,
        fontSize: 10,
    },
});





