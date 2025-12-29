/**
 * 회원가입 3단계 컴포넌트 - 관심분야 선택
 * react-hook-form Controller를 사용한 구현
 */

import { Chip } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { INTEREST_TAGS, InterestTag } from "@/feature/profile/const";
import { useCategories } from "@/hooks/useCategories";
import { useEffect, useMemo } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Alert, StyleSheet, Text, View } from "react-native";
import { SignUpFormValues } from "./schemas/signUpSchema";

export function SignUpStep3() {
    const { control, setValue } = useFormContext<SignUpFormValues>();
    const { categories: categoryList } = useCategories();

    const selectedCategoriesRaw = useWatch({ control, name: "categories" });

    // 기존 문자열 값이 있을 수 있으므로 숫자만 필터링
    const selectedCategories = useMemo(() => {
        const raw = selectedCategoriesRaw || [];
        if (!Array.isArray(raw)) return [];
        return raw.filter((item): item is number => typeof item === "number");
    }, [selectedCategoriesRaw]);

    // 문자열 값이 있으면 자동으로 숫자만 남기도록 정리
    useEffect(() => {
        const raw = selectedCategoriesRaw || [];
        if (!Array.isArray(raw)) return;
        const hasString = raw.some((item) => typeof item === "string");
        if (hasString) {
            const numbersOnly = raw.filter(
                (item): item is number => typeof item === "number"
            );
            setValue("categories", numbersOnly, {
                shouldValidate: false,
                shouldDirty: false,
            });
        }
    }, [selectedCategoriesRaw, setValue]);

    // API에서 받아온 categories를 InterestTag 형식으로 변환 (id 포함)
    // categoryList가 있으면 사용하고, 없으면 기존 INTEREST_TAGS 사용
    const interestTags = useMemo(() => {
        if (categoryList && categoryList.length > 0) {
            // API 응답 형식에 맞게 변환 (id 포함)
            return categoryList.map((category) => ({
                id: category.id,
                first_depth: category.first_depth || category.name,
                second_depth: category.second_depth || category.name,
            }));
        }
        // 기존 INTEREST_TAGS는 id가 없으므로 임시로 인덱스 사용
        return INTEREST_TAGS.map((tag, index) => ({
            id: index,
            ...tag,
        }));
    }, [categoryList]);

    const handleTagPress = (tag: InterestTag & { id: number }) => {
        const tagId = tag.id;

        // 이미 선택된 경우 제거
        if (selectedCategories.includes(tagId)) {
            const next = selectedCategories.filter((id) => id !== tagId);
            setValue("categories", next, {
                shouldValidate: true,
                shouldDirty: true,
            });
            return;
        }

        // 최대 5개 제한 체크
        if (selectedCategories.length >= 5) {
            Alert.alert(
                "선택 제한",
                "관심분야는 최대 5개까지 선택할 수 있어요"
            );
            return;
        }

        // 새 항목 추가
        const next = [...selectedCategories, tagId];
        setValue("categories", next, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    // 카테고리별로 태그 그룹화
    const tagsByCategory = useMemo(() => {
        return interestTags.reduce((acc, tag) => {
            if (!acc[tag.first_depth]) {
                acc[tag.first_depth] = [];
            }
            acc[tag.first_depth].push(tag);
            return acc;
        }, {} as Record<string, (InterestTag & { id: number })[]>);
    }, [interestTags]);

    return (
        <Controller
            control={control}
            name="categories"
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
                                        const tagId = (
                                            tag as InterestTag & { id: number }
                                        ).id;
                                        const isSelected =
                                            selectedCategories.includes(tagId);
                                        return (
                                            <Chip
                                                key={`${tag.first_depth}-${tag.second_depth}-${index}`}
                                                label={tag.second_depth}
                                                selected={isSelected}
                                                variant="multi"
                                                style="line"
                                                onPress={() =>
                                                    handleTagPress(
                                                        tag as InterestTag & {
                                                            id: number;
                                                        }
                                                    )
                                                }
                                            />
                                        );
                                    })}
                                </View>
                            </View>
                        );
                    })}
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
