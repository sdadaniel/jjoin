/**
 * 관심분야 선택 폼 컴포넌트
 * react-hook-form Controller를 사용한 구현
 */

import { Input, Tag } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { useCategories } from "@/hooks/useCategories";
import { categoryIdType } from "@/service/member/type";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MAX_INTERESTS, PROFILE_LABELS, PROFILE_PLACEHOLDERS } from "../const";
import { ProfileEditFormValues } from "../schemas/profileEditSchema";
import { InterestSelectModal } from "./InterestSelectModal";

export function InterestsForm() {
    const { control, setValue } = useFormContext<ProfileEditFormValues>();

    const { categories } = useCategories();

    const [showInterestModal, setShowInterestModal] = useState(false);

    const member_category = useWatch({ control, name: "member_category" });

    const maxInterests = MAX_INTERESTS;

    // InterestSelectModal에서 받은 categoryId 배열을 categoryIdType[]로 변환
    const handleInterestApply = (categoryIds: number[]) => {
        const newCategoryIds: categoryIdType[] = categoryIds.map(
            (categoryId) => ({
                categoryId,
            })
        );

        setValue("member_category", newCategoryIds);
        setShowInterestModal(false);
    };

    // categoryId로 태그 제거
    const handleInterestRemove = (categoryId: number) => {
        if (!member_category || !Array.isArray(member_category)) {
            return;
        }
        const newCategories = member_category.filter(
            (item: categoryIdType) => item.categoryId !== categoryId
        );
        setValue("member_category", newCategories);
    };

    return (
        <>
            <Controller
                control={control}
                name="member_category"
                render={({ field: { value }, fieldState: { error } }) => (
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
                                    state={
                                        error
                                            ? "error"
                                            : value && value.length > 0
                                            ? "typed"
                                            : "placeholder"
                                    }
                                    editable={false}
                                    errorMessage={
                                        error ? error.message : undefined
                                    }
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
                        {member_category?.length > 0 && (
                            <View style={styles.selectedInterestTags}>
                                {member_category.map((category, index) => {
                                    const categoryItem = categories?.find(
                                        (cat) => cat.id === category.categoryId
                                    );
                                    return (
                                        <Tag
                                            key={category.categoryId}
                                            label={
                                                categoryItem?.first_depth +
                                                "•" +
                                                categoryItem?.second_depth
                                            }
                                            onPress={() =>
                                                handleInterestRemove(
                                                    category.categoryId
                                                )
                                            }
                                        />
                                    );
                                })}
                            </View>
                        )}
                        {error && (
                            <Text style={styles.errorText}>
                                {error.message}
                            </Text>
                        )}
                    </View>
                )}
            />

            {/* 관심분야 선택 모달 */}
            <InterestSelectModal
                visible={showInterestModal}
                selectedInterests={
                    member_category?.map(
                        (item: categoryIdType) => item.categoryId
                    ) || []
                }
                categories={categories}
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
