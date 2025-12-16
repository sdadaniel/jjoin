/**
 * 관심분야 선택 폼 컴포넌트
 */

import { Chip, Input } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
    INTEREST_TAGS,
    MAX_INTERESTS,
    PROFILE_LABELS,
    PROFILE_PLACEHOLDERS,
} from "../const";
import { InterestSelectModal } from "./InterestSelectModal";

interface InterestsFormProps {
    selectedInterests: string[];
    onSelectedInterestsChange: (interests: string[]) => void;
    showInterestModal: boolean;
    onShowInterestModalChange: (show: boolean) => void;
}

export function InterestsForm({
    selectedInterests,
    onSelectedInterestsChange,
    showInterestModal,
    onShowInterestModalChange,
}: InterestsFormProps) {
    // 선택된 태그 정보 가져오기
    const selectedTags = INTEREST_TAGS.filter((tag) =>
        selectedInterests.includes(tag.id)
    );

    const maxInterests = MAX_INTERESTS;

    const handleInterestApply = (interests: string[]) => {
        onSelectedInterestsChange(interests);
    };

    return (
        <>
            <View style={styles.inputWrapper}>
                <View style={styles.labelRow}>
                    <Text style={styles.label}>{PROFILE_LABELS.interests}</Text>
                    <Text style={styles.required}>*</Text>
                </View>
                <Pressable
                    style={styles.interestsInputContainer}
                    onPress={() => onShowInterestModalChange(true)}
                >
                    <View style={styles.inputWrapperInner} pointerEvents="none">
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
                        {selectedTags.map((tag) => (
                            <Chip
                                key={tag.id}
                                label={tag.label}
                                selected={true}
                                variant="multi"
                                style="line"
                                onPress={() => {
                                    onSelectedInterestsChange(
                                        selectedInterests.filter(
                                            (id) => id !== tag.id
                                        )
                                    );
                                }}
                            />
                        ))}
                    </View>
                )}
            </View>

            {/* 관심분야 선택 모달 */}
            <InterestSelectModal
                visible={showInterestModal}
                selectedInterests={selectedInterests}
                onClose={() => onShowInterestModalChange(false)}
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
});
