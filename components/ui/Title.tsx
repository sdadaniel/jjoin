import { Colors, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, TextProps, View } from "react-native";

export type TitleProps = TextProps & {
    /**
     * 표시할 제목 텍스트
     */
    text: string;
    /**
     * 기본값: Colors.extra[400]
     */
    color?: string;
};

/**
 * Figma 타이틀 스타일 (H3, Extra/400 색상) 적용 텍스트 컴포넌트
 */
export function Title({
    text,
    color = Colors.extra[400],
    style,
    ...rest
}: TitleProps) {
    return (
        <View style={styles.container}>
            <Text {...rest} style={[styles.title, { color }, style]}>
                {text}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 54,
        paddingHorizontal: 20,
        justifyContent: "center",
    },
    title: {
        ...Typography.h3,
    },
});
