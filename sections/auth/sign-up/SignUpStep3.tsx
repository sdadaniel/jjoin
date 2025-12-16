/**
 * 회원가입 3단계 컴포넌트 - 관심분야 선택
 * react-hook-form Controller를 사용한 구현
 */

import { Chip } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { Controller, useFormContext } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import {
    CATEGORY_LABELS,
    INTEREST_TAGS,
    InterestCategory,
    InterestTag,
} from "./const";
import { SignUpFormValues } from "./schemas/signUpSchema";

export function SignUpStep3() {
    const {
        control,
        setValue,
        watch,
        formState: { errors },
    } = useFormContext<SignUpFormValues>();

    const selectedInterests = watch("selectedInterests");

    const handleTagPress = (tagId: string) => {
        if (selectedInterests.includes(tagId)) {
            // 이미 선택된 태그면 제거
            setValue(
                "selectedInterests",
                selectedInterests.filter((id) => id !== tagId)
            );
        } else {
            // 선택되지 않은 태그면 추가
            setValue("selectedInterests", [...selectedInterests, tagId]);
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
        <Controller
            control={control}
            name="selectedInterests"
            render={() => (
                <>
                    {/* 관심분야 카테고리별 섹션 */}
                    {Object.entries(tagsByCategory).map(([category, tags]) => {
                        const categoryLabel =
                            CATEGORY_LABELS.find((cat) => cat.key === category)
                                ?.value || category;

                        return (
                            <View key={category} style={styles.categorySection}>
                                <Text style={styles.categoryTitle}>
                                    {categoryLabel}
                                </Text>
                                <View style={styles.tagsContainer}>
                                    {tags.map((tag) => {
                                        const isSelected =
                                            selectedInterests.includes(tag.id);
                                        return (
                                            <Chip
                                                key={tag.id}
                                                label={tag.label}
                                                selected={isSelected}
                                                variant="multi"
                                                style="line"
                                                onPress={() =>
                                                    handleTagPress(tag.id)
                                                }
                                            />
                                        );
                                    })}
                                </View>
                            </View>
                        );
                    })}
                    {errors.selectedInterests && (
                        <Text style={styles.errorText}>
                            {errors.selectedInterests.message}
                        </Text>
                    )}
                </>
            )}
        />
    );
}

const styles = StyleSheet.create({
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
    errorText: {
        ...Typography.caption,
        color: Colors.error,
        marginTop: 4,
    },
});
