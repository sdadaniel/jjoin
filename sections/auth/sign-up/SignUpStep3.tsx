/**
 * 회원가입 3단계 컴포넌트 - 관심분야 선택
 * react-hook-form Controller를 사용한 구현
 */

import { Chip, Input } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { InterestSelectModal } from "@/feature/profile/components/InterestSelectModal";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { INTEREST_TAGS } from "./const";
import { SignUpFormValues } from "./schemas/signUpSchema";

export function SignUpStep3() {
    const {
        control,
        setValue,
        watch,
        formState: { errors },
    } = useFormContext<SignUpFormValues>();

    const [showInterestModal, setShowInterestModal] = useState(false);
    const selectedInterests = watch("selectedInterests");

    // 선택된 태그 정보 가져오기
    const selectedTags = INTEREST_TAGS.filter((tag) =>
        selectedInterests.includes(tag.id)
    );

    const handleInterestApply = (interests: string[]) => {
        setValue("selectedInterests", interests);
    };

    return (
        <>
            <Controller
                control={control}
                name="selectedInterests"
                render={() => (
                    <View style={styles.inputWrapper}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>관심분야</Text>
                            <Text style={styles.required}>*</Text>
                        </View>
                        <Pressable
                            style={styles.interestsInputContainer}
                            onPress={() => setShowInterestModal(true)}
                        >
                            <View
                                style={styles.inputWrapperInner}
                                pointerEvents="none"
                            >
                                <Input
                                    placeholder="관심분야를 선택해주세요"
                                    value=""
                                    onChangeText={() => {}}
                                    state="placeholder"
                                    editable={false}
                                />
                                <View style={styles.iconWrapper}>
                                    <MaterialIcons
                                        name="search"
                                        size={24}
                                        color={Colors.extra[400]}
                                    />
                                </View>
                            </View>
                        </Pressable>
                        {/* 선택된 관심사 태그 */}
                        {selectedTags.length > 0 && (
                            <View style={styles.selectedInterestTags}>
                                {selectedTags.map((tag) => (
                                    <Chip
                                        key={tag.id}
                                        label={tag.label}
                                        selected={true}
                                        variant="multi"
                                        style="line"
                                        onPress={() => {
                                            setValue(
                                                "selectedInterests",
                                                selectedInterests.filter(
                                                    (id) => id !== tag.id
                                                )
                                            );
                                        }}
                                    />
                                ))}
                            </View>
                        )}
                        {errors.selectedInterests && (
                            <Text style={styles.errorText}>
                                {errors.selectedInterests.message}
                            </Text>
                        )}
                    </View>
                )}
            />

            {/* 관심분야 선택 모달 */}
            <InterestSelectModal
                visible={showInterestModal}
                selectedInterests={selectedInterests}
                onClose={() => setShowInterestModal(false)}
                onApply={handleInterestApply}
                maxInterests={999}
            />
        </>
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
    required: {
        ...Typography.bodyMedium,
        color: Colors.error,
    },
    interestsInputContainer: {
        position: "relative",
    },
    inputWrapperInner: {
        position: "relative",
        width: "100%",
    },
    iconWrapper: {
        position: "absolute",
        right: 16,
        top: "50%",
        transform: [{ translateY: -12 }],
        zIndex: 1,
        pointerEvents: "none",
    },
    selectedInterestTags: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 8,
    },
    errorText: {
        ...Typography.caption,
        color: Colors.error,
        marginTop: 4,
    },
});
