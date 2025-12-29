/**
 * 관심분야 선택 폼 컴포넌트
 * react-hook-form Controller를 사용한 구현
 */

import { Input, Tag } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
    INTEREST_TAGS,
    MAX_INTERESTS,
    PROFILE_LABELS,
    PROFILE_PLACEHOLDERS,
} from "../const";
import { ProfileEditFormValues } from "../schemas/profileEditSchema";
import { InterestSelectModal } from "./InterestSelectModal";

export function InterestsForm() {
    const {
        control,
        setValue,
        watch,
        formState: { errors },
    } = useFormContext<ProfileEditFormValues>();

    const [showInterestModal, setShowInterestModal] = useState(false);

    const selectedInterests = useWatch({ control, name: "selectedInterests" });

    // 선택된 태그 정보 가져오기
    const selectedTags = INTEREST_TAGS.filter((tag) => {
        const tagKey = `${tag.first_depth}:${tag.second_depth}`;
        return selectedInterests.includes(tagKey);
    });

    const maxInterests = MAX_INTERESTS;

    const handleInterestApply = (interests: string[]) => {
        setValue("selectedInterests", interests);
        setShowInterestModal(false);
    };

    const handleInterestRemove = (interestId: string) => {
        const newInterests = selectedInterests.filter(
            (id) => id !== interestId
        );
        setValue("selectedInterests", newInterests);
    };

    return (
        <>
            <Controller
                control={control}
                name="selectedInterests"
                render={({ field: { value } }) => (
                    <View style={styles.inputWrapper}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>
                                {PROFILE_LABELS.interests}
                            </Text>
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
                                    placeholder={PROFILE_PLACEHOLDERS.interests.replace(
                                        "5",
                                        maxInterests.toString()
                                    )}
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
                                {selectedTags.map((tag, index) => {
                                    const tagKey = `${tag.first_depth}:${tag.second_depth}`;
                                    return (
                                        <Tag
                                            key={`${tag.first_depth}-${tag.second_depth}-${index}`}
                                            label={tag.second_depth}
                                            onPress={() =>
                                                handleInterestRemove(tagKey)
                                            }
                                        />
                                    );
                                })}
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
                maxInterests={maxInterests}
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
