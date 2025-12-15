/**
 * 회원가입 3단계 컴포넌트 - 관심분야 선택
 */

import { Chip, ProgressIndicator } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View } from "react-native";
import {
    CATEGORY_LABELS,
    INTEREST_TAGS,
    InterestCategory,
    InterestTag,
    STEP3_INSTRUCTION,
} from "./const";

export interface SignUpStep3Props {
    // 상태 값들
    selectedInterests: string[]; // 선택된 관심분야 ID 배열
    loading: boolean;

    // 상태 변경 핸들러들
    onInterestsChange: (interests: string[]) => void;
}

export function SignUpStep3({
    selectedInterests,
    loading,
    onInterestsChange,
}: SignUpStep3Props) {
    const handleTagPress = (tagId: string) => {
        if (selectedInterests.includes(tagId)) {
            // 이미 선택된 태그면 제거
            onInterestsChange(selectedInterests.filter((id) => id !== tagId));
        } else {
            // 선택되지 않은 태그면 추가
            onInterestsChange([...selectedInterests, tagId]);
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

    return (
        <>
            {/* 진행 상태 표시 */}
            <ProgressIndicator totalSteps={3} currentStep={3} />

            {/* 안내 문구 */}
            <View style={styles.instructionContainer}>
                <Text style={styles.instructionText}>
                    {STEP3_INSTRUCTION.text}{" "}
                    <Text style={styles.instructionHighlight}>
                        {STEP3_INSTRUCTION.highlight}
                    </Text>
                    {STEP3_INSTRUCTION.suffix}
                </Text>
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
    instructionContainer: {
        marginBottom: 32,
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
    categorySection: {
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
