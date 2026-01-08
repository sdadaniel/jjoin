/**
 * Button 컴포넌트 (Tamagui 스타일링 활용)
 * Figma 디자인 시스템 기반 버튼 컴포넌트
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { Pressable, StyleSheet, ViewStyle } from "react-native";
import { Spinner, Text } from "tamagui";

export type ButtonVariant = "fill" | "line";
export type ButtonColor = "primary" | "extra";
export type ButtonSize = "large" | "medium" | "small";

export interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: ButtonVariant;
    color?: ButtonColor;
    size?: ButtonSize;
    disabled?: boolean;
    loading?: boolean;
    /**
     * true면 버튼을 완전 라운드(pill) 형태로 렌더링합니다.
     */
    round?: boolean;
    style?: ViewStyle;
}

const sizeStyles = StyleSheet.create({
    large: {
        height: 51,
        paddingHorizontal: 24,
        minWidth: 89,
    },
    medium: {
        height: 44,
        paddingHorizontal: 20,
        minWidth: 76,
    },
    small: {
        height: 32,
        paddingHorizontal: 16,
        minWidth: 64,
    },
});

const textSizeStyles = {
    large: Typography.subtitleLarge,
    medium: Typography.subtitleMedium,
    small: Typography.caption,
};

// 버튼 스타일 설정 객체
const buttonStyles = {
    fill: {
        primary: {
            backgroundColor: Colors.primary[300],
            textColor: Colors.white,
        },
        extra: {
            backgroundColor: Colors.extra[700],
            textColor: Colors.white,
        },
    },
    line: {
        primary: {
            borderColor: Colors.primary[300],
            textColor: Colors.primary[300],
        },
        extra: {
            borderColor: Colors.extra[300],
            textColor: Colors.extra[700],
        },
    },
} as const;

const radiusBySize: Record<ButtonSize, number> = {
    large: sizeStyles.large.height / 2,
    medium: sizeStyles.medium.height / 2,
    small: sizeStyles.small.height / 2,
};

export function Button({
    title,
    onPress,
    variant = "fill",
    color = "primary",
    size = "large",
    disabled = false,
    loading = false,
    round = false,
    style,
}: ButtonProps) {
    const isDisabled = disabled || loading;

    // 배경색 결정
    const bg =
        variant === "fill"
            ? buttonStyles.fill[color].backgroundColor
            : "transparent";

    // 테두리 색상 결정
    const borderColor =
        variant === "line"
            ? buttonStyles.line[color].borderColor
            : "transparent";

    // 텍스트 색상 결정
    const textColor =
        variant === "fill"
            ? buttonStyles.fill[color].textColor
            : buttonStyles.line[color].textColor;

    const borderRadius = round ? radiusBySize[size] : BorderRadius.md;

    return (
        <Pressable
            onPress={onPress}
            disabled={isDisabled}
            style={({ pressed }) => [
                sizeStyles[size],
                {
                    backgroundColor: bg,
                    borderWidth: variant === "line" ? 1 : 0,
                    borderColor: borderColor,
                    borderRadius,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: isDisabled ? 0.5 : pressed ? 0.8 : 1,
                },
                style,
            ]}
        >
            {loading ? (
                <Spinner size="small" color={textColor} />
            ) : (
                <Text
                    fontSize={textSizeStyles[size].fontSize}
                    lineHeight={textSizeStyles[size].lineHeight}
                    fontWeight={textSizeStyles[size].fontWeight}
                    color={textColor}
                >
                    {title}
                </Text>
            )}
        </Pressable>
    );
}
