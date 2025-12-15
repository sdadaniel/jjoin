/**
 * Radio 컴포넌트 (Tamagui 스타일링 활용)
 * Figma 디자인 시스템 기반 라디오 버튼 컴포넌트
 */

import { Colors } from "@/constants/designTokens";
import { Pressable, View, StyleSheet } from "react-native";

export interface RadioProps {
    selected?: boolean;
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
    outerCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
    },
    innerCircle: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
});

export function Radio({
    selected = false,
    onPress,
    disabled = false,
}: RadioProps) {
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
                    styles.outerCircle,
                    {
                        borderColor: selected
                            ? Colors.primary[300]
                            : Colors.extra[300],
                    },
                ]}
            >
                {selected && (
                    <View
                        style={[
                            styles.innerCircle,
                            {
                                backgroundColor: Colors.primary[300],
                            },
                        ]}
                    />
                )}
            </View>
        </Pressable>
    );
}
