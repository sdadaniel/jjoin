/**
 * 쪼인 만들기 폼 컴포넌트
 */

import { Input, Spacer, Tag } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { INTEREST_TAGS } from "@/feature/profile/const";
import { simplifyCityName } from "@/util/regions";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MakeJoinFormValues } from "../schemas/makeJoinSchema";
import { CategorySelectModal } from "./CategorySelectModal";
import { ImageUploader } from "./ImageUploader";
import { RegionSelectModalSingle } from "./RegionSelectModalSingle";

export function MakeJoinForm() {
    const { control, setValue, watch } = useFormContext<MakeJoinFormValues>();

    const maxDescriptionLength = 500;

    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showRegionModal, setShowRegionModal] = useState(false);

    const watchCategory = useWatch({
        control,
        name: "category",
    });
    const watchRegion = useWatch({
        control,
        name: "region",
    });

    return (
        <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            {/* 쪼인명 */}
            <Controller
                control={control}
                name="title"
                render={({
                    field: { onChange, onBlur, value },
                    fieldState: { error },
                }) => (
                    <Input
                        label="쪼인명"
                        required
                        placeholder="2~30자 이내로 작성해주세요"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        autoCapitalize="sentences"
                        state={
                            error ? "error" : value ? "typed" : "placeholder"
                        }
                        errorMessage={error?.message}
                    />
                )}
            />
            <Spacer size={24} />
            {/* 카테고리 */}
            <Controller
                control={control}
                name="category"
                render={({
                    field: { value, onChange },
                    fieldState: { error },
                }) => {
                    // 선택된 카테고리의 라벨 찾기
                    const selectedCategoryLabel = value
                        ? (() => {
                              const [first_depth, second_depth] =
                                  value.split(":");
                              const tag = INTEREST_TAGS.find(
                                  (tag) =>
                                      tag.first_depth === first_depth &&
                                      tag.second_depth === second_depth
                              );
                              return tag?.second_depth || null;
                          })()
                        : null;
                    const displayText = selectedCategoryLabel || "";

                    return (
                        <View style={styles.section}>
                            <View style={styles.labelRow}>
                                <Text style={styles.sectionLabel}>
                                    카테고리
                                </Text>
                                <Text style={styles.required}>*</Text>
                            </View>
                            <Pressable
                                style={[
                                    styles.selectButton,
                                    error && styles.selectButtonError,
                                ]}
                                onPress={() => setShowCategoryModal(true)}
                            >
                                {displayText ? (
                                    <Text style={styles.selectedText}>
                                        {displayText}
                                    </Text>
                                ) : (
                                    <Text style={styles.placeholderText}>
                                        카테고리를 선택해주세요
                                    </Text>
                                )}
                                <MaterialIcons
                                    name="search"
                                    size={24}
                                    color={Colors.extra[400]}
                                />
                            </Pressable>
                            {error && (
                                <Text style={styles.errorText}>
                                    {error.message}
                                </Text>
                            )}
                        </View>
                    );
                }}
            />
            {/* 선택된 카테고리 표시 (input 밖) */}
            {watchCategory &&
                (() => {
                    const [first_depth, second_depth] =
                        watchCategory.split(":");
                    const selectedTag = INTEREST_TAGS.find(
                        (tag) =>
                            tag.first_depth === first_depth &&
                            tag.second_depth === second_depth
                    );
                    if (!selectedTag) return null;

                    const formattedLabel = `${selectedTag.first_depth} • ${selectedTag.second_depth}`;

                    return (
                        <View style={styles.tagsContainer}>
                            <Tag
                                label={formattedLabel}
                                onPress={() => {
                                    setValue("category", null);
                                }}
                            />
                        </View>
                    );
                })()}
            <Spacer size={24} />
            {/* 활동지역 */}
            <Controller
                control={control}
                name="region"
                render={({ field: { value }, fieldState: { error } }) => {
                    // 선택된 지역의 표시 텍스트 생성
                    const displayText = value
                        ? (() => {
                              const parts = value.fullName.split(" ");
                              const city = simplifyCityName(parts[0]);
                              const district = parts.slice(1).join(" ");
                              return `${city}•${district}`;
                          })()
                        : "";

                    return (
                        <View style={styles.section}>
                            <View style={styles.labelRow}>
                                <Text style={styles.sectionLabel}>
                                    활동지역
                                </Text>
                                <Text style={styles.required}>*</Text>
                            </View>
                            <Pressable
                                style={[
                                    styles.selectButton,
                                    error && styles.selectButtonError,
                                ]}
                                onPress={() => setShowRegionModal(true)}
                            >
                                {displayText ? (
                                    <Text style={styles.selectedText}>
                                        {displayText}
                                    </Text>
                                ) : (
                                    <Text style={styles.placeholderText}>
                                        활동지역을 선택해주세요
                                    </Text>
                                )}
                                <MaterialIcons
                                    name="search"
                                    size={24}
                                    color={Colors.extra[400]}
                                />
                            </Pressable>
                            {error && (
                                <Text style={styles.errorText}>
                                    {error.message}
                                </Text>
                            )}
                        </View>
                    );
                }}
            />
            {/* 선택된 활동지역 표시 (input 밖) */}
            {watchRegion && (
                <View style={styles.tagsContainer}>
                    {(() => {
                        const parts = watchRegion.fullName.split(" ");
                        const city = simplifyCityName(parts[0]);
                        const district = parts.slice(1).join(" ");
                        const formattedLabel = `${city}•${district}`;

                        return (
                            <Tag
                                label={formattedLabel}
                                onPress={() => {
                                    setValue("region", null);
                                }}
                            />
                        );
                    })()}
                </View>
            )}
            <Spacer size={24} />
            {/* 모임소개 */}
            <Controller
                control={control}
                name="description"
                render={({
                    field: { onChange, value },
                    fieldState: { error },
                }) => {
                    const count = (value ?? "").replace(/\s/g, "").length;

                    return (
                        <View style={styles.section}>
                            <View style={styles.labelRow}>
                                <Text style={styles.sectionLabel}>
                                    모임소개
                                </Text>
                                <Text style={styles.required}>*</Text>
                            </View>
                            <View style={styles.textAreaWrapper}>
                                <View style={styles.textAreaContainer}>
                                    <Input
                                        placeholder="우리 모임을 간단하게 소개해주세요"
                                        value={value}
                                        onChangeText={(text) => {
                                            // 500자 제한
                                            if (
                                                text.replace(/\s/g, "")
                                                    .length <=
                                                maxDescriptionLength
                                            ) {
                                                onChange(text);
                                            }
                                        }}
                                        autoCapitalize="sentences"
                                        state={
                                            error
                                                ? "error"
                                                : value
                                                ? "typed"
                                                : "placeholder"
                                        }
                                        multiline
                                        style={styles.textAreaInput}
                                    />
                                </View>
                                <Text style={styles.characterCount}>
                                    {count}/{maxDescriptionLength}
                                </Text>
                            </View>
                            {error && (
                                <Text style={styles.errorText}>
                                    {error.message}
                                </Text>
                            )}
                        </View>
                    );
                }}
            />
            <Spacer size={24} />
            {/* 대표사진 */}
            <Controller
                control={control}
                name="images"
                render={({
                    field: { value, onChange },
                    fieldState: { error },
                }) => (
                    <View style={styles.section}>
                        <ImageUploader
                            images={value}
                            onImagesChange={onChange}
                            maxImages={5}
                        />
                        {error && (
                            <Text style={styles.errorText}>
                                {error.message}
                            </Text>
                        )}
                    </View>
                )}
            />
            <Spacer size={24} />
            {/* 최대정원 */}
            <Controller
                control={control}
                name="maxParticipants"
                render={({
                    field: { onChange, value },
                    fieldState: { error },
                }) => (
                    <View style={styles.section}>
                        <View style={styles.labelRow}>
                            <Text style={styles.sectionLabel}>최대정원</Text>
                            <Text style={styles.required}>*</Text>
                        </View>
                        <View style={styles.maxParticipantsWrapper}>
                            <Input
                                placeholder="300"
                                value={value}
                                onChangeText={onChange}
                                keyboardType="number-pad"
                                state={
                                    error
                                        ? "error"
                                        : value
                                        ? "typed"
                                        : "placeholder"
                                }
                                errorMessage={error?.message}
                                style={styles.maxParticipantsInput}
                            />
                            <Text style={styles.suffix}>명</Text>
                        </View>
                    </View>
                )}
            />
            <Spacer size={100} />
            {/* 모달들 */}
            <CategorySelectModal
                visible={showCategoryModal}
                selectedCategory={watch("category")}
                onClose={() => setShowCategoryModal(false)}
                onApply={(categoryId) => {
                    setValue("category", categoryId);
                    setShowCategoryModal(false);
                }}
            />
            <RegionSelectModalSingle
                visible={showRegionModal}
                selectedRegion={watchRegion}
                onClose={() => setShowRegionModal(false)}
                onApply={(selectedRegion) => {
                    setValue("region", selectedRegion);
                    setShowRegionModal(false);
                }}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.lg,
        paddingTop: 24,
        paddingBottom: 100,
    },
    section: {
        gap: Spacing.md,
    },
    labelRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    sectionLabel: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
    },
    required: {
        ...Typography.subtitleMedium,
        color: Colors.error,
        marginLeft: 2,
    },
    selectButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.extra[300],
        backgroundColor: Colors.white,
        minHeight: 52,
    },
    selectedText: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
        flex: 1,
    },
    placeholderText: {
        ...Typography.bodyLarge,
        color: Colors.extra[400],
        flex: 1,
    },
    regionTagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: Spacing.sm,
        flex: 1,
    },
    textAreaWrapper: {
        gap: Spacing.xs,
    },
    textAreaContainer: {
        minHeight: 100,
    },
    textAreaInput: {
        minHeight: 100,
        textAlignVertical: "top",
        paddingTop: 14,
    },
    characterCount: {
        ...Typography.caption,
        color: Colors.extra[500],
        textAlign: "right",
        marginTop: Spacing.xs,
    },
    maxParticipantsWrapper: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
    },
    maxParticipantsInput: {
        flex: 1,
    },
    suffix: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
    },
    selectButtonError: {
        borderColor: Colors.error,
    },
    errorText: {
        ...Typography.caption,
        color: Colors.error,
        marginTop: Spacing.xs,
    },
    tagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: Spacing.sm,
        marginTop: Spacing.md,
        paddingHorizontal: Spacing.lg,
    },
});
