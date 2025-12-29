/**
 * 자기소개 입력 폼 컴포넌트
 * react-hook-form Controller를 사용한 구현
 */

import { Colors, Typography } from "@/constants/designTokens";
import { Controller, useFormContext } from "react-hook-form";
import { StyleSheet, Text, TextInput, View } from "react-native";
import {
    MAX_INTRODUCTION_LENGTH,
    PROFILE_LABELS,
    PROFILE_PLACEHOLDERS,
} from "../const";
import { ProfileEditFormValues } from "../schemas/profileEditSchema";

export function IntroductionForm() {
    const { control } = useFormContext<ProfileEditFormValues>();

    const maxLength = MAX_INTRODUCTION_LENGTH;

    return (
        <Controller
            control={control}
            name="introduction"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
                <View style={styles.inputWrapper}>
                    <View style={styles.labelRow}>
                        <Text style={styles.label}>
                            {PROFILE_LABELS.introduction}
                        </Text>
                    </View>
                    <View
                        style={[
                            styles.textAreaContainer,
                            error && styles.textAreaContainerError,
                        ]}
                    >
                        <TextInput
                            style={styles.textArea}
                            placeholder={PROFILE_PLACEHOLDERS.introduction}
                            placeholderTextColor={Colors.extra[400]}
                            value={value || ""}
                            onChangeText={(text) => {
                                if (text.length <= maxLength) {
                                    onChange(text);
                                }
                            }}
                            multiline
                            maxLength={maxLength}
                            textAlignVertical="top"
                        />
                        <Text style={styles.charCount}>
                            {(value || "").length}/{maxLength}
                        </Text>
                    </View>
                    {error && (
                        <Text style={styles.errorText}>{error.message}</Text>
                    )}
                </View>
            )}
        />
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
    textAreaContainerError: {
        borderColor: Colors.error,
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
    errorText: {
        ...Typography.caption,
        color: Colors.error,
        marginTop: 4,
    },
});
