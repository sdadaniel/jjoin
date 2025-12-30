/**
 * Input 컴포넌트 (Tamagui 기반)
 * Figma 디자인 시스템 기반 입력 필드 컴포넌트
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { useState } from "react";
import { StyleSheet, TextInput, TextInputProps, View } from "react-native";
import { styled, Text, XStack, YStack } from "tamagui";

export type InputState = "placeholder" | "typing" | "typed" | "error";

export interface InputProps {
    label?: string;
    required?: boolean;
    errorMessage?: string;
    state?: InputState;
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    autoCapitalize?: "none" | "sentences" | "words" | "characters";
    editable?: boolean;
    multiline?: boolean;
    style?: TextInputProps["style"];
    endAdornment?: React.ReactNode;
    [key: string]: any;
}

const LabelText = styled(Text, {
    fontSize: Typography.subtitleMedium.fontSize,
    lineHeight: Typography.subtitleMedium.lineHeight,
    fontWeight: Typography.subtitleMedium.fontWeight,
    color: Colors.extra[700],
});

const RequiredText = styled(Text, {
    fontSize: Typography.subtitleMedium.fontSize,
    lineHeight: Typography.subtitleMedium.lineHeight,
    fontWeight: Typography.subtitleMedium.fontWeight,
    color: Colors.error,
});

const ErrorText = styled(Text, {
    fontSize: Typography.caption.fontSize,
    lineHeight: Typography.caption.lineHeight,
    fontWeight: Typography.caption.fontWeight,
    color: Colors.error,
});

const getInputStyle = (state: InputState, isFocused: boolean) => {
    const baseStyle = styles.base;
    let borderColor: string = Colors.extra[300];

    if (state === "error") {
        borderColor = Colors.error;
    } else if (isFocused || state === "typing" || state === "typed") {
        borderColor = Colors.extra[300];
    }

    return [baseStyle, { borderColor }];
};

export function Input({
    label,
    required = false,
    errorMessage,
    state = "placeholder",
    value,
    onChangeText,
    placeholder,
    autoCapitalize = "none",
    editable = true,
    multiline = false,
    style,
    onBlur,
    onFocus,
    endAdornment,
    ...props
}: InputProps) {
    const [isFocused, setIsFocused] = useState(false);

    const handleFocus = (e: any) => {
        setIsFocused(true);
        onFocus?.(e);
    };

    const handleBlur = (e: any) => {
        setIsFocused(false);
        onBlur?.(e);
    };

    return (
        <YStack gap={8}>
            {label && (
                <YStack flexDirection="row">
                    <LabelText>{label}</LabelText>
                    {required && <RequiredText>*</RequiredText>}
                </YStack>
            )}

            <XStack style={styles.xStack}>
                <TextInput
                    style={[getInputStyle(state, isFocused), style]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={Colors.extra[400]}
                    autoCapitalize={autoCapitalize}
                    editable={editable}
                    multiline={multiline}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    textAlignVertical={multiline ? "top" : "center"}
                    {...props}
                />
                {endAdornment && <View>{endAdornment}</View>}
            </XStack>
            {state === "error" && errorMessage && (
                <ErrorText>{errorMessage}</ErrorText>
            )}
        </YStack>
    );
}

const styles = StyleSheet.create({
    xStack: {
        alignItems: "flex-end",
        gap: 10,
    },
    base: {
        width: "100%",
        fontSize: Typography.bodyLarge.fontSize,
        fontWeight: Typography.bodyLarge.fontWeight,
        color: Colors.extra[700],
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderRadius: BorderRadius.md,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 14,
        minHeight: 52,
    },
});
