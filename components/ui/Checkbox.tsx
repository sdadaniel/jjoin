/**
 * Checkbox 컴포넌트 (Tamagui 스타일링 활용)
 * Figma 디자인 시스템 기반 체크박스 컴포넌트
 */

import { Colors, BorderRadius } from "@/constants/designTokens";
import { Pressable, View, StyleSheet } from "react-native";

export interface CheckboxProps {
    checked?: boolean;
    onPress?: () => void;
    disabled?: boolean;
}

const styles = StyleSheet.create({
    container: {
        width: 20,
        height: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: BorderRadius.sm / 2,
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
    },
    checkmark: {
        width: 6,
        height: 10,
        borderBottomWidth: 2,
        borderRightWidth: 2,
        borderColor: Colors.white,
        transform: [{ rotate: "45deg" }],
        marginTop: -2,
    },
});

export function Checkbox({
    checked = false,
    onPress,
    disabled = false,
}: CheckboxProps) {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={({ pressed }) => [
                styles.container,
                {
                    opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
                },
            ]}
        >
            <View
                style={[
                    styles.checkbox,
                    {
                        backgroundColor: checked
                            ? Colors.primary[300]
                            : "transparent",
                        borderColor: checked
                            ? Colors.primary[300]
                            : Colors.extra[300],
                    },
                ]}
            >
                {checked && <View style={styles.checkmark} />}
            </View>
        </Pressable>
    );
}
