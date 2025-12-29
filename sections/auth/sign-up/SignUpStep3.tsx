/**
 * 회원가입 3단계 컴포넌트 - 관심분야 선택
 * react-hook-form Controller를 사용한 구현
 */

import { Chip } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { INTEREST_TAGS, InterestTag } from "@/feature/profile/const";
import { useCategories } from "@/hooks/useCategories";
import { useMemo } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import { SignUpFormValues } from "./schemas/signUpSchema";

export function SignUpStep3() {
    const { control, setValue } = useFormContext<SignUpFormValues>();
    const { categories } = useCategories();

    const selectedInterests =
        useWatch({ control, name: "selectedInterests" }) || [];

    const handleTagPress = (tag: InterestTag) => {
        const tagKey = `${tag.first_depth}:${tag.second_depth}`;
        const next = selectedInterests.includes(tagKey)
            ? selectedInterests.filter((id) => id !== tagKey)
            : [...selectedInterests, tagKey];
        setValue("selectedInterests", next, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    // API에서 받아온 categories를 InterestTag 형식으로 변환
    // categories가 있으면 사용하고, 없으면 기존 INTEREST_TAGS 사용
    const interestTags = useMemo(() => {
        if (categories && categories.length > 0) {
            // API 응답 형식에 맞게 변환 (필요시 수정)
            // 예시: categories가 { id, name, first_depth, second_depth } 형식이라고 가정
            return categories.map((category) => ({
                first_depth: category.first_depth || category.name,
                second_depth: category.second_depth || category.name,
            })) as InterestTag[];
        }
        return INTEREST_TAGS;
    }, [categories]);

    // 카테고리별로 태그 그룹화
    const tagsByCategory = useMemo(() => {
        return interestTags.reduce((acc, tag) => {
            if (!acc[tag.first_depth]) {
                acc[tag.first_depth] = [];
            }
            acc[tag.first_depth].push(tag);
            return acc;
        }, {} as Record<string, InterestTag[]>);
    }, [interestTags]);

    return (
        <Controller
            control={control}
            name="selectedInterests"
            render={({ fieldState: { error } }) => (
                <>
                    {/* 관심분야 카테고리별 섹션 */}
                    {Object.entries(tagsByCategory).map(([category, tags]) => {
                        return (
                            <View key={category} style={styles.categorySection}>
                                <Text style={styles.categoryTitle}>
                                    {category}
                                </Text>
                                <View style={styles.tagsContainer}>
                                    {tags.map((tag, index) => {
                                        const tagKey = `${tag.first_depth}:${tag.second_depth}`;
                                        const isSelected =
                                            selectedInterests.includes(tagKey);
                                        return (
                                            <Chip
                                                key={`${tag.first_depth}-${tag.second_depth}-${index}`}
                                                label={tag.second_depth}
                                                selected={isSelected}
                                                variant="multi"
                                                style="line"
                                                onPress={() =>
                                                    handleTagPress(tag)
                                                }
                                            />
                                        );
                                    })}
                                </View>
                            </View>
                        );
                    })}
                    {error && (
                        <Text style={styles.errorText}>{error.message}</Text>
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
