/**
 * 디자인 시스템 토큰
 * Figma 디자인 시스템에서 추출한 색상, 타이포그래피, 간격 등의 토큰
 */

import { Platform } from "react-native";

/**
 * 색상 팔레트
 */
export const Colors = {
    // Primary 색상
    primary: {
        100: "#F8F5FB",
        200: "#AF60FF",
        300: "#8E1EFF", // 메인 Primary 색상
    },
    // Extra 색상 (폰트에 사용)
    extra: {
        100: "#FAFAFA",
        200: "#EDEDED",
        300: "#D9D9D9",
        400: "#AEAEAE",
        500: "#898989",
        600: "#565656",
        700: "#343235",
    },
    // 기본 색상
    white: "#FFFFFF",
    error: "#FD5555",
} as const;

/**
 * 타이포그래피 스타일
 */
export const Typography = {
    h1: {
        fontSize: 24,
        lineHeight: 28,
        fontWeight: "700" as const,
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
    },
    h2: {
        fontSize: 20,
        lineHeight: 28,
        fontWeight: "700" as const,
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
    },
    h3: {
        fontSize: 18,
        lineHeight: 24,
        fontWeight: "700" as const,
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
    },
    subtitleLarge: {
        fontSize: 16,
        lineHeight: 24,
        fontWeight: "600" as const,
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
    },
    subtitleMedium: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: "600" as const,
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
    },
    bodyLarge: {
        fontSize: 16,
        lineHeight: 24,
        fontWeight: "500" as const,
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
    },
    bodyMedium: {
        fontSize: 14,
        lineHeight: 22,
        fontWeight: "500" as const,
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
    },
    caption: {
        fontSize: 13,
        lineHeight: 16,
        fontWeight: "500" as const,
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
    },
} as const;

/**
 * 간격 (Spacing)
 */
export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
} as const;

/**
 * Border Radius
 */
export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
} as const;

/**
 * 공통 스크린 스타일 설정
 */
export const ScreenStyles = {
    defaultBackgroundColor: Colors.white,
    contentStyle: {
        backgroundColor: Colors.white,
    },
} as const;
