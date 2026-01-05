/**
 * 공지 게시글 칩 컴포넌트
 * Figma 디자인 기반 공지 게시글 표시용 칩
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { Pressable, StyleSheet, Text } from "react-native";

export interface NoticeChipProps {
    label: string;
    onPress?: () => void;
}

export function NoticeChip({ label, onPress }: NoticeChipProps) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.container,
                {
                    opacity: pressed ? 0.8 : 1,
                },
            ]}
        >
            <Text style={styles.label} numberOfLines={1} ellipsizeMode="tail">
                {label}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.primary[100],
        borderRadius: BorderRadius.sm,
        paddingHorizontal: 16,
        paddingVertical: 12,
        width: "100%",
        alignItems: "flex-start",
        justifyContent: "center",
    },
    label: {
        ...Typography.subtitleMedium,
        color: Colors.primary[300],
    },
});
