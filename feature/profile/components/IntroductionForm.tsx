/**
 * 자기소개 입력 폼 컴포넌트
 */

import { Colors, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, TextInput, View } from "react-native";
import {
    MAX_INTRODUCTION_LENGTH,
    PROFILE_LABELS,
    PROFILE_PLACEHOLDERS,
} from "../const";

interface IntroductionFormProps {
    introduction: string;
    onIntroductionChange: (value: string) => void;
    maxLength?: number; // 기본값: MAX_INTRODUCTION_LENGTH
}

export function IntroductionForm({
    introduction,
    onIntroductionChange,
    maxLength = MAX_INTRODUCTION_LENGTH,
}: IntroductionFormProps) {
    const handleTextChange = (text: string) => {
        if (text.length <= maxLength) {
            onIntroductionChange(text);
        }
    };

    return (
        <View style={styles.inputWrapper}>
            <View style={styles.labelRow}>
                <Text style={styles.label}>{PROFILE_LABELS.introduction}</Text>
            </View>
            <View style={styles.textAreaContainer}>
                <TextInput
                    style={styles.textArea}
                    placeholder={PROFILE_PLACEHOLDERS.introduction}
                    placeholderTextColor={Colors.extra[400]}
                    value={introduction}
                    onChangeText={handleTextChange}
                    multiline
                    maxLength={maxLength}
                    textAlignVertical="top"
                />
                <Text style={styles.charCount}>
                    {introduction.length}/{maxLength}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    inputWrapper: {
        gap: 8,
    },
    labelRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    label: {
        ...Typography.bodyMedium,
        color: Colors.extra[700],
    },
    textAreaContainer: {
        position: "relative",
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.extra[300],
        borderRadius: 8,
        minHeight: 120,
    },
    textArea: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 40,
        fontSize: Typography.bodyLarge.fontSize,
        lineHeight: Typography.bodyLarge.lineHeight,
    },
    charCount: {
        ...Typography.caption,
        color: Colors.extra[400],
        position: "absolute",
        bottom: 12,
        right: 16,
    },
});
