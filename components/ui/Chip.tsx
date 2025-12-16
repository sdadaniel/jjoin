/**
 * Chip 컴포넌트 (Tamagui 스타일링 활용)
 * Figma 디자인 시스템 기반 칩 컴포넌트 (다중선택/단일선택)
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { Pressable, StyleSheet } from "react-native";
import { Text } from "tamagui";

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
    const bg = selected ? Colors.white : "transparent";

    const shadow = selected
        ? {
              shadowColor: Colors.extra[700],
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
          }
        : {};
    // 테두리 색상 결정

    // 텍스트 색상 결정
    const textColor = selected ? Colors.extra[700] : Colors.extra[600];

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                {
                    backgroundColor: bg,
                    borderWidth: style === "line" ? 1 : 0,
                    borderRadius: BorderRadius.sm,
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pressed ? 0.8 : 1,
                    height: 36,

                    ...shadow,
                },
            ]}
        >
            <Text
                fontSize={Typography.bodyMedium.fontSize}
                fontWeight={Typography.bodyMedium.fontWeight}
                color={textColor}
            >
                {label}
            </Text>
        </Pressable>
    );
}
