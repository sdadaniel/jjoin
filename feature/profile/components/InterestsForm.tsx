/**
 * 관심분야 선택 폼 컴포넌트
 */

import { Chip } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
    CATEGORY_LABELS,
    INTEREST_TAGS,
    InterestCategory,
    InterestTag,
    MAX_INTERESTS,
    PROFILE_LABELS,
    PROFILE_PLACEHOLDERS,
} from "../const";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Input } from "@/components/ui";

interface InterestsFormProps {
    selectedInterests: string[];
    onSelectedInterestsChange: (interests: string[]) => void;
    maxInterests?: number; // 기본값: MAX_INTERESTS
}

export function InterestsForm({
    selectedInterests,
    onSelectedInterestsChange,
    maxInterests = MAX_INTERESTS,
}: InterestsFormProps) {
    const handleTagPress = (tagId: string) => {
        if (selectedInterests.includes(tagId)) {
            // 이미 선택된 태그면 제거
            onSelectedInterestsChange(
                selectedInterests.filter((id) => id !== tagId)
            );
        } else {
            // 최대 개수 체크
            if (selectedInterests.length >= maxInterests) {
                return;
            }
            // 선택되지 않은 태그면 추가
            onSelectedInterestsChange([...selectedInterests, tagId]);
        }
    };

    // 카테고리별로 태그 그룹화
    const tagsByCategory = INTEREST_TAGS.reduce((acc, tag) => {
        if (!acc[tag.category]) {
            acc[tag.category] = [];
        }
        acc[tag.category].push(tag);
        return acc;
    }, {} as Record<InterestCategory, InterestTag[]>);

    // 선택된 태그 정보 가져오기
    const selectedTags = INTEREST_TAGS.filter((tag) =>
        selectedInterests.includes(tag.id)
    );

    return (
        <>
            <View style={styles.inputWrapper}>
                <View style={styles.labelRow}>
                    <Text style={styles.label}>{PROFILE_LABELS.interests}</Text>
                    <Text style={styles.required}>*</Text>
                </View>
                <Pressable
                    style={styles.interestsInputContainer}
                    disabled={selectedInterests.length >= maxInterests}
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
                        {selectedTags.map((tag) => (
                            <Chip
                                key={tag.id}
                                label={tag.label}
                                selected={true}
                                variant="multi"
                                style="line"
                                onPress={() => handleTagPress(tag.id)}
                            />
                        ))}
                    </View>
                )}
            </View>

            {/* 관심분야 카테고리별 섹션 */}
            {Object.entries(tagsByCategory).map(([category, tags]) => (
                <View key={category} style={styles.categorySection}>
                    <Text style={styles.categoryTitle}>
                        {CATEGORY_LABELS[category as InterestCategory]}
                    </Text>
                    <View style={styles.tagsContainer}>
                        {tags.map((tag) => {
                            const isSelected = selectedInterests.includes(
                                tag.id
                            );
                            return (
                                <Chip
                                    key={tag.id}
                                    label={tag.label}
                                    selected={isSelected}
                                    variant="multi"
                                    style="line"
                                    onPress={() => handleTagPress(tag.id)}
                                    disabled={
                                        !isSelected &&
                                        selectedInterests.length >= maxInterests
                                    }
                                />
                            );
                        })}
                    </View>
                </View>
            ))}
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
    categorySection: {
        marginTop: 24,
        marginBottom: 24,
    },
    categoryTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        marginBottom: 12,
    },
    tagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
});

