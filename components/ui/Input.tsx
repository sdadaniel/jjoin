/**
 * Input 컴포넌트 (Tamagui 기반)
 * Figma 디자인 시스템 기반 입력 필드 컴포넌트
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { useState } from "react";
import { styled, Input as TamaguiInput, Text, YStack } from "tamagui";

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
    [key: string]: any;
}

const StyledInput = styled(TamaguiInput, {
    fontSize: Typography.bodyLarge.fontSize,
    lineHeight: Typography.bodyLarge.lineHeight,
    fontWeight: Typography.bodyLarge.fontWeight,
    color: Colors.extra[700],
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    minHeight: 52,
    placeholderTextColor: Colors.extra[400],
    textAlignVertical: "center",
    includeFontPadding: false,
    variants: {
        state: {
            placeholder: {
                borderColor: Colors.extra[300],
            },
            typing: {
                borderColor: Colors.primary[300],
            },
            typed: {
                borderColor: Colors.primary[300],
            },
            error: {
                borderColor: Colors.error,
            },
        },
    } as const,
});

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
    marginLeft: 2,
});

const ErrorText = styled(Text, {
    fontSize: Typography.caption.fontSize,
    lineHeight: Typography.caption.lineHeight,
    fontWeight: Typography.caption.fontWeight,
    color: Colors.error,
});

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
    ...props
}: InputProps) {
    const [isFocused, setIsFocused] = useState(false);

    const inputState =
        state === "error"
            ? "error"
            : isFocused || state === "typing" || state === "typed"
            ? "typed"
            : "placeholder";

    return (
        <YStack gap={8}>
            {label && (
                <YStack flexDirection="row" alignItems="center">
                    <LabelText>{label}</LabelText>
                    {required && <RequiredText>*</RequiredText>}
                </YStack>
            )}
            <StyledInput
                state={inputState}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                autoCapitalize={autoCapitalize}
                editable={editable}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                {...props}
            />
            {state === "error" && errorMessage && (
                <ErrorText>{errorMessage}</ErrorText>
            )}
        </YStack>
    );
}
