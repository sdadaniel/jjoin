/**
 * Chip 컴포넌트 (Tamagui 스타일링 활용)
 * Figma 디자인 시스템 기반 칩 컴포넌트 (다중선택/단일선택)
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { Pressable, StyleSheet } from "react-native";
import { Text } from "tamagui";

export type ChipVariant = "multi" | "single";

export interface ChipProps {
    label: string;
    selected?: boolean;
    variant?: ChipVariant;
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
    onPress,
}: ChipProps) {
    // variant에 따라 스타일 결정
    // multi: line 스타일 (테두리)
    // single: fill 스타일 (배경색)
    const isMulti = variant === "multi";

    // 배경색 결정
    const bg = isMulti
        ? "transparent" // multi는 배경 없음
        : selected
        ? Colors.extra[700] // single 선택됨: 어두운 회색
        : Colors.extra[100]; // single 선택 안됨: 밝은 회색

    // 테두리 색상 결정
    const borderColor = isMulti
        ? selected
            ? Colors.primary[300] // multi 선택됨
            : Colors.extra[300] // multi 선택 안됨
        : "transparent"; // single은 테두리 없음

    // 텍스트 색상 결정
    const textColor = isMulti
        ? selected
            ? Colors.primary[300] // multi 선택됨
            : Colors.extra[600] // multi 선택 안됨
        : selected
        ? Colors.white // single 선택됨: 흰색
        : Colors.extra[400]; // single 선택 안됨: 밝은 회색

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                variantStyles[variant],
                {
                    backgroundColor: bg,
                    borderWidth: isMulti ? 1 : 0,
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
                fontWeight={Typography.bodyMedium.fontWeight}
                color={textColor}
            >
                {label}
            </Text>
        </Pressable>
    );
}
