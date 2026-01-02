/**
 * Tamagui 타입 확장
 * textVariants를 사용하기 위한 타입 정의
 */

declare module "@tamagui/core" {
    interface TextStylePropsBase {
        variant?:
            | "h1"
            | "h2"
            | "h3"
            | "subtitleLarge"
            | "subtitleMedium"
            | "bodyLarge"
            | "bodyMedium"
            | "caption";
    }
}
