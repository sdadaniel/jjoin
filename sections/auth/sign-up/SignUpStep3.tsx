/**
 * 회원가입 3단계 컴포넌트 - 관심분야 선택
 * react-hook-form Controller를 사용한 구현
 */

import { Chip } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { INTEREST_TAGS, InterestTag } from "@/feature/profile/const";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import { SignUpFormValues } from "./schemas/signUpSchema";

export function SignUpStep3() {
    const {
        control,
        setValue,
        formState: { errors },
    } = useFormContext<SignUpFormValues>();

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

    // 카테고리별로 태그 그룹화
    const tagsByCategory = INTEREST_TAGS.reduce((acc, tag) => {
        if (!acc[tag.first_depth]) {
            acc[tag.first_depth] = [];
        }
        acc[tag.first_depth].push(tag);
        return acc;
    }, {} as Record<string, InterestTag[]>);

    return (
        <Controller
            control={control}
            name="selectedInterests"
            render={() => (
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
