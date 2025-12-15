/**
 * 회원가입 2단계 컴포넌트 - 모임 유형 선택
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
    MEETING_ATMOSPHERE_OPTIONS,
    MEETING_FORM_OPTIONS,
    MEETING_FREQUENCY_OPTIONS,
    STEP2_SECTION_TITLES,
} from "./const";
import { useSignUp } from "./context/SignUpContext";

export type MeetingForm = "online" | "offline" | null;
export type MeetingFrequency = "regular" | "one-time" | null;
export type MeetingAtmosphere = "professional" | "casual" | null;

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
        meetingForm,
        setMeetingForm,
        meetingFrequency,
        setMeetingFrequency,
        meetingAtmosphere,
        setMeetingAtmosphere,
    } = useSignUp();
    return (
        <>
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
                                setMeetingForm(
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
                                setMeetingFrequency(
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
                                setMeetingAtmosphere(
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
