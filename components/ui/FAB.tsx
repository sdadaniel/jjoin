/**
 * FAB (Floating Action Button) 컴포넌트
 * 좌하단에 고정된 플로팅 액션 버튼
 */

import { Colors, Spacing, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "tamagui";

export interface FABProps {
    /**
     * 버튼 텍스트
     */
    label: string;
    /**
     * 버튼 클릭 핸들러
     */
    onPress: () => void;
    /**
     * 버튼 표시 여부
     */
    visible?: boolean;
}

/**
 * FAB (Floating Action Button) 컴포넌트
 * 좌하단에 고정된 플로팅 액션 버튼
 */
export function FAB({ label, onPress, visible = true }: FABProps) {
    if (!visible) {
        return null;
    }

    return (
        <View style={styles.container} pointerEvents="box-none">
            <Pressable
                onPress={onPress}
                style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed,
                ]}
            >
                <MaterialIcons name="add" size={24} color={Colors.white} />
                <Text style={styles.label}>{label}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        right: Spacing.lg,
        bottom: Spacing.lg,
        zIndex: 1000,
    },
    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.primary[300],
        paddingHorizontal: 20,
        paddingLeft: 16,
        paddingVertical: 16,
        borderRadius: 100,
        gap: 8,
        // 그림자 효과 (Figma 디자인 기반)
        shadowColor: "#000",
        shadowOffset: {
            width: 4,
            height: 5,
        },
        shadowOpacity: 0.3,
        shadowRadius: 9.3,
        elevation: 8, // Android 그림자
    },
    buttonPressed: {
        opacity: 0.8,
    },
    label: {
        ...Typography.subtitleMedium,
        color: Colors.white,
    },
});
