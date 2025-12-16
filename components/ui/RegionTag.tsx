/**
 * 활동지역 태그 컴포넌트
 * 선택된 지역을 표시하는 태그 (X 버튼 포함)
 */

import { Colors, Typography, BorderRadius } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

export interface RegionTagProps {
    label: string;
    onRemove?: () => void;
}

export function RegionTag({ label, onRemove }: RegionTagProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>{label}</Text>
            {onRemove && (
                <Pressable onPress={onRemove} style={styles.removeButton}>
                    <MaterialIcons
                        name="close"
                        size={16}
                        color={Colors.extra[700]}
                    />
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.extra[100],
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: BorderRadius.md,
        gap: 8,
    },
    text: {
        ...Typography.bodyMedium,
        color: Colors.extra[700],
    },
    removeButton: {
        width: 16,
        height: 16,
        alignItems: "center",
        justifyContent: "center",
    },
});








