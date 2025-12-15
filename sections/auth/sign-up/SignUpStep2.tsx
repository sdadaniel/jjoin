/**
 * 회원가입 2단계 컴포넌트 - 모임 유형 선택
 */

import { ProgressIndicator } from "@/components/ui";
import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
    MEETING_ATMOSPHERE_OPTIONS,
    MEETING_FORM_OPTIONS,
    MEETING_FREQUENCY_OPTIONS,
    STEP2_INSTRUCTION,
    STEP2_SECTION_TITLES,
} from "./const";

export type MeetingForm = "online" | "offline" | null;
export type MeetingFrequency = "regular" | "one-time" | null;
export type MeetingAtmosphere = "professional" | "casual" | null;

export interface SignUpStep2Props {
    // 상태 값들
    meetingForm: MeetingForm;
    meetingFrequency: MeetingFrequency;
    meetingAtmosphere: MeetingAtmosphere;
    loading: boolean;

    // 상태 변경 핸들러들
    onMeetingFormChange: (value: MeetingForm) => void;
    onMeetingFrequencyChange: (value: MeetingFrequency) => void;
    onMeetingAtmosphereChange: (value: MeetingAtmosphere) => void;
}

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

export function SignUpStep2({
    meetingForm,
    meetingFrequency,
    meetingAtmosphere,
    loading,
    onMeetingFormChange,
    onMeetingFrequencyChange,
    onMeetingAtmosphereChange,
}: SignUpStep2Props) {
    return (
        <>
            {/* 진행 상태 표시 */}
            <ProgressIndicator totalSteps={3} currentStep={2} />

            {/* 안내 문구 */}
            <View style={styles.instructionContainer}>
                <Text style={styles.instructionText}>
                    {STEP2_INSTRUCTION.text}{" "}
                    <Text style={styles.instructionHighlight}>
                        {STEP2_INSTRUCTION.highlight}
                    </Text>
                    {STEP2_INSTRUCTION.suffix}
                </Text>
            </View>

            {/* 모임 형태 섹션 */}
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
                            selected={meetingForm === option.value}
                            onPress={() =>
                                onMeetingFormChange(
                                    meetingForm === option.value
                                        ? null
                                        : option.value
                                )
                            }
                        />
                    ))}
                </View>
            </View>

            {/* 모임 빈도 섹션 */}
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
                            selected={meetingFrequency === option.value}
                            onPress={() =>
                                onMeetingFrequencyChange(
                                    meetingFrequency === option.value
                                        ? null
                                        : option.value
                                )
                            }
                        />
                    ))}
                </View>
            </View>

            {/* 모임 분위기 섹션 */}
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
                            selected={meetingAtmosphere === option.value}
                            onPress={() =>
                                onMeetingAtmosphereChange(
                                    meetingAtmosphere === option.value
                                        ? null
                                        : option.value
                                )
                            }
                        />
                    ))}
                </View>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    instructionContainer: {
        marginBottom: 40,
    },
    instructionText: {
        ...Typography.h2,
        color: Colors.extra[700],
        lineHeight: 28,
    },
    instructionHighlight: {
        ...Typography.h2,
        color: Colors.primary[300],
        lineHeight: 28,
    },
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
        borderWidth: 2,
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
});
