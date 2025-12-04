/**
 * Chip 컴포넌트 (Tamagui 스타일링 활용)
 * Figma 디자인 시스템 기반 칩 컴포넌트 (다중선택/단일선택)
 */

import { Colors, Typography, BorderRadius } from "@/constants/designTokens";
import { Text } from "tamagui";
import { Pressable, StyleSheet } from "react-native";

export type ChipVariant = "multi" | "single";
export type ChipStyle = "fill" | "line";

export interface ChipProps {
    label: string;
    selected?: boolean;
    variant?: ChipVariant;
    style?: ChipStyle;
    onPress?: () => void;
}

const variantStyles = StyleSheet.create({
    multi: {
        height: 36,
        minWidth: 66,
    },
    single: {
        height: 32,
        minWidth: 63,
    },
});

export function Chip({
    label,
    selected = false,
    variant = "multi",
    style = "line",
    onPress,
}: ChipProps) {
    // 배경색 결정
    const bg =
        style === "fill"
            ? selected
                ? Colors.primary[300]
                : Colors.extra[200]
            : "transparent";

    // 테두리 색상 결정
    const borderColor =
        style === "line"
            ? selected
                ? Colors.primary[300]
                : Colors.extra[300]
            : "transparent";

    // 텍스트 색상 결정
    const textColor =
        style === "fill"
            ? selected
                ? Colors.white
                : Colors.extra[600]
            : selected
              ? Colors.primary[300]
              : Colors.extra[600];

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                variantStyles[variant],
                {
                    backgroundColor: bg,
                    borderWidth: style === "line" ? 1 : 0,
                    borderColor: borderColor,
                    borderRadius: BorderRadius.sm,
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pressed ? 0.8 : 1,
                },
            ]}
        >
            <Text
                fontSize={Typography.bodyMedium.fontSize}
                lineHeight={Typography.bodyMedium.lineHeight}
                fontWeight={Typography.bodyMedium.fontWeight}
                color={textColor}
            >
                {label}
            </Text>
        </Pressable>
    );
}
