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
import {
    convertRegionCodesToSelectedRegions,
    getRegionCodes,
} from "@/feature/profile/utils";
import { useCategories } from "@/hooks/useCategories";
import { formatRegionCodes } from "@/util/regions";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MakeJoinFormValues } from "../schemas/makeJoinSchema";
import { CategorySelectModal } from "./CategorySelectModal";
import { ImageUploader } from "./ImageUploader";
import { RegionSelectModalSingle } from "./RegionSelectModalSingle";

export function MakeJoinForm() {
    const { control, setValue } = useFormContext<MakeJoinFormValues>();
    const { categories } = useCategories();

    const maxDescriptionLength = 500;

    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showRegionModal, setShowRegionModal] = useState(false);

    const watchCategory = useWatch({
        control,
        name: "category_id",
    });
    const watchRegion = useWatch({
        control,
        name: "region_code",
    });

    // 선택된 카테고리 정보 가져오기
    const selectedCategory = useMemo(() => {
        if (!watchCategory || !categories) {
            return null;
        }
        return categories.find((cat) => cat.id === watchCategory) || null;
    }, [watchCategory, categories]);

    // 카테고리 표시 텍스트 생성 (대분류 • 중분류)
    const categoryDisplayText = useMemo(() => {
        if (!selectedCategory) {
            return "";
        }
        const firstDepth =
            selectedCategory.first_depth || selectedCategory.name || "";
        const secondDepth = selectedCategory.second_depth || "";
        return secondDepth ? `${firstDepth} • ${secondDepth}` : firstDepth;
    }, [selectedCategory]);

    // 지역 표시 텍스트 생성 (시/도 • 구/시/군)
    const regionDisplayText = useMemo(() => {
        if (!watchRegion) {
            return "";
        }
        return formatRegionCodes([watchRegion]);
    }, [watchRegion]);

    // region_code를 SelectedRegion으로 변환
    const selectedRegion = useMemo(() => {
        if (!watchRegion) {
            return null;
        }
        const regions = convertRegionCodesToSelectedRegions([watchRegion]);
        return regions.length > 0 ? regions[0] : null;
    }, [watchRegion]);

    return (
        <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            {/* 쪼인명 */}
            <Controller
                control={control}
                name="name"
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
                name="category_id"
                render={({
                    field: { value, onChange },
                    fieldState: { error },
                }) => {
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
                                <Text style={styles.placeholderText}>
                                    카테고리를 선택해주세요
                                </Text>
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
            {watchCategory && categoryDisplayText && (
                <View style={styles.tagsContainer}>
                    <Tag
                        label={categoryDisplayText}
                        onPress={() => {
                            setValue("category_id", null);
                        }}
                    />
                </View>
            )}
            <Spacer size={24} />
            {/* 활동지역 */}
            <Controller
                control={control}
                name="region_code"
                render={({ field: { value }, fieldState: { error } }) => {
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
                                <Text style={styles.placeholderText}>
                                    활동지역을 선택해주세요
                                </Text>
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
                    <Tag
                        label={regionDisplayText}
                        onPress={() => {
                            setValue("region_code", null);
                        }}
                    />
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
                name="file_url"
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
                name="max_members"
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
                                value={value ? String(value) : ""}
                                onChangeText={(text) => {
                                    const num = parseInt(text, 10);
                                    onChange(isNaN(num) ? 0 : num);
                                }}
                                keyboardType="number-pad"
                                state={
                                    error
                                        ? "error"
                                        : value && value > 0
                                        ? "typed"
                                        : "placeholder"
                                }
                                errorMessage={error?.message}
                                style={styles.maxParticipantsInput}
                                endAdornment={
                                    <Text style={styles.suffix}>명</Text>
                                }
                            />
                        </View>
                    </View>
                )}
            />
            <Spacer size={100} />
            {/* 모달들 */}
            <CategorySelectModal
                visible={showCategoryModal}
                selectedCategory={watchCategory}
                onClose={() => setShowCategoryModal(false)}
                onApply={(categoryId) => {
                    setValue("category_id", categoryId);
                    setShowCategoryModal(false);
                }}
            />
            <RegionSelectModalSingle
                visible={showRegionModal}
                selectedRegion={selectedRegion}
                onClose={() => setShowRegionModal(false)}
                onApply={(selectedRegion) => {
                    const regionCodes = getRegionCodes(
                        selectedRegion ? [selectedRegion] : []
                    );
                    setValue("region_code", regionCodes[0] || null);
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
        width: 113,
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
