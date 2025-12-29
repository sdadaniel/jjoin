/**
 * 회원가입 2단계 컴포넌트 - 모임 유형 선택
 * react-hook-form Controller를 사용한 구현
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
    MEETING_ATMOSPHERE_OPTIONS,
    MEETING_FORM_OPTIONS,
    MEETING_FREQUENCY_OPTIONS,
    STEP2_SECTION_TITLES,
} from "./const";
import { SignUpFormValues } from "./schemas/signUpSchema";

interface OptionButtonProps {
    icon: React.ComponentProps<typeof MaterialIcons>["name"];
    label: string;
    selected: boolean;
    onPress: () => void;
}

function OptionButton({ icon, label, selected, onPress }: OptionButtonProps) {
    return (
        <Pressable
            style={[
                styles.optionButton,
                selected && styles.optionButtonSelected,
            ]}
            onPress={onPress}
        >
            <MaterialIcons name={icon} size={32} color={Colors.primary[300]} />
            <Text
                style={[
                    styles.optionLabel,
                    selected && styles.optionLabelSelected,
                ]}
            >
                {label}
            </Text>
        </Pressable>
    );
}

export function SignUpStep2() {
    const {
        control,
        formState: { errors },
    } = useFormContext<SignUpFormValues>();

    return (
        <>
            {/* 모임 형태 섹션 */}
            <Controller
                control={control}
                name="meetingForm"
                render={({
                    field: { onChange, value },
                    fieldState: { error, isTouched },
                }) => (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            {STEP2_SECTION_TITLES.form}
                        </Text>
                        <View style={styles.optionsRow}>
                            {MEETING_FORM_OPTIONS.map((option) => (
                                <OptionButton
                                    key={option.value}
                                    icon={option.icon}
                                    label={option.label}
                                    selected={value === option.value}
                                    onPress={() =>
                                        onChange(
                                            value === option.value
                                                ? null
                                                : option.value
                                        )
                                    }
                                />
                            ))}
                        </View>
                        {error && isTouched && (
                            <Text style={styles.errorText}>
                                {error.message}
                            </Text>
                        )}
                    </View>
                )}
            />

            {/* 모임 빈도 섹션 */}
            <Controller
                control={control}
                name="meetingFrequency"
                render={({
                    field: { onChange, value },
                    fieldState: { error, isTouched },
                }) => (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            {STEP2_SECTION_TITLES.frequency}
                        </Text>
                        <View style={styles.optionsRow}>
                            {MEETING_FREQUENCY_OPTIONS.map((option) => (
                                <OptionButton
                                    key={option.value}
                                    icon={option.icon}
                                    label={option.label}
                                    selected={value === option.value}
                                    onPress={() =>
                                        onChange(
                                            value === option.value
                                                ? null
                                                : option.value
                                        )
                                    }
                                />
                            ))}
                        </View>
                        {error && isTouched && (
                            <Text style={styles.errorText}>
                                {error.message}
                            </Text>
                        )}
                    </View>
                )}
            />

            {/* 모임 분위기 섹션 */}
            <Controller
                control={control}
                name="meetingAtmosphere"
                render={({
                    field: { onChange, value },
                    fieldState: { error, isTouched },
                }) => (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            {STEP2_SECTION_TITLES.atmosphere}
                        </Text>
                        <View style={styles.optionsRow}>
                            {MEETING_ATMOSPHERE_OPTIONS.map((option) => (
                                <OptionButton
                                    key={option.value}
                                    icon={option.icon}
                                    label={option.label}
                                    selected={value === option.value}
                                    onPress={() =>
                                        onChange(
                                            value === option.value
                                                ? null
                                                : option.value
                                        )
                                    }
                                />
                            ))}
                        </View>
                        {error && isTouched && (
                            <Text style={styles.errorText}>
                                {error.message}
                            </Text>
                        )}
                    </View>
                )}
            />
        </>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        marginBottom: 12,
    },
    optionsRow: {
        flexDirection: "row",
        gap: 12,
    },
    optionButton: {
        flex: 1,
        backgroundColor: Colors.extra[100],
        borderWidth: 1,
        borderColor: Colors.extra[300],
        borderRadius: BorderRadius.md,
        paddingVertical: 20,
        paddingHorizontal: 16,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        minHeight: 100,
    },
    optionButtonSelected: {
        borderColor: Colors.primary[300],
        borderWidth: 1,
    },
    optionLabel: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        textAlign: "center",
    },
    optionLabelSelected: {
        color: Colors.extra[700],
        fontWeight: "600",
    },
    errorText: {
        ...Typography.caption,
        color: Colors.error,
        marginTop: 8,
    },
});
