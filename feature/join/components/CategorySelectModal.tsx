/**
 * 카테고리 선택 모달 컴포넌트
 * 대카테고리(라디오)와 소카테고리(체크박스) 선택
 */

import { Button } from "@/components/ui";
import { Checkbox } from "@/components/ui/Checkbox";
import { PortalModal } from "@/components/ui/PortalModal";
import { Radio } from "@/components/ui/Radio";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import {
    CATEGORY_LABELS,
    INTEREST_TAGS,
    InterestCategory,
} from "@/sections/auth/sign-up/const";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SelectedCategory } from "../schemas/makeJoinSchema";

export interface CategorySelectModalProps {
    visible: boolean;
    selectedCategories: SelectedCategory[];
    onClose: () => void;
    onApply: (categories: SelectedCategory[]) => void;
}

export function CategorySelectModal({
    visible,
    selectedCategories: initialSelectedCategories,
    onClose,
    onApply,
}: CategorySelectModalProps) {
    const insets = useSafeAreaInsets();
    // 현재 보고 있는 대카테고리 (UI용 - 오른쪽 패널 표시용)
    const [currentMainCategory, setCurrentMainCategory] =
        useState<InterestCategory>("exercise");
    // 각 대카테고리별로 선택된 소카테고리들
    const [selectedSubCategoriesByMain, setSelectedSubCategoriesByMain] =
        useState<Record<InterestCategory, Set<string>>>(() => {
            const initial: Record<InterestCategory, Set<string>> = {} as Record<
                InterestCategory,
                Set<string>
            >;
            // 초기 선택값에서 상태 복원
            if (initialSelectedCategories.length > 0) {
                initialSelectedCategories.forEach((cat) => {
                    const mainKey = CATEGORY_LABELS.find(
                        (c) => c.value === cat.mainCategory
                    )?.key;
                    if (mainKey) {
                        if (!initial[mainKey]) {
                            initial[mainKey] = new Set();
                        }
                        const subTag = INTEREST_TAGS.find(
                            (tag) =>
                                tag.label === cat.subCategory &&
                                tag.category === mainKey
                        );
                        if (subTag) {
                            initial[mainKey].add(subTag.id);
                        }
                    }
                });
                // 첫 번째 카테고리의 대카테고리를 현재 보는 대카테고리로 설정
                const firstMainKey = CATEGORY_LABELS.find(
                    (c) => c.value === initialSelectedCategories[0].mainCategory
                )?.key;
                if (firstMainKey) {
                    setCurrentMainCategory(firstMainKey);
                }
            }
            return initial;
        });

    // 모달이 열릴 때 초기 선택값 복원
    useEffect(() => {
        if (visible) {
            const initial: Record<InterestCategory, Set<string>> = {} as Record<
                InterestCategory,
                Set<string>
            >;
            if (initialSelectedCategories.length > 0) {
                initialSelectedCategories.forEach((cat) => {
                    const mainKey = CATEGORY_LABELS.find(
                        (c) => c.value === cat.mainCategory
                    )?.key;
                    if (mainKey) {
                        if (!initial[mainKey]) {
                            initial[mainKey] = new Set();
                        }
                        const subTag = INTEREST_TAGS.find(
                            (tag) =>
                                tag.label === cat.subCategory &&
                                tag.category === mainKey
                        );
                        if (subTag) {
                            initial[mainKey].add(subTag.id);
                        }
                    }
                });
                setSelectedSubCategoriesByMain(initial);
                // 첫 번째 카테고리의 대카테고리를 현재 보는 대카테고리로 설정
                const firstMainKey = CATEGORY_LABELS.find(
                    (c) => c.value === initialSelectedCategories[0].mainCategory
                )?.key;
                if (firstMainKey) {
                    setCurrentMainCategory(firstMainKey);
                } else {
                    setCurrentMainCategory("exercise");
                }
            } else {
                setCurrentMainCategory("exercise");
            }
        }
    }, [visible, initialSelectedCategories]);

    // 현재 보고 있는 대카테고리의 소카테고리 목록
    const currentSubCategories = INTEREST_TAGS.filter(
        (tag) => tag.category === currentMainCategory
    );

    // 현재 대카테고리에서 선택된 소카테고리들
    const currentSelectedSubCategories =
        selectedSubCategoriesByMain[currentMainCategory] || new Set<string>();

    // 소카테고리 선택/해제
    const toggleSubCategory = (subCategoryId: string) => {
        setSelectedSubCategoriesByMain((prev) => {
            const newState = { ...prev };
            if (!newState[currentMainCategory]) {
                newState[currentMainCategory] = new Set();
            }
            const currentSet = new Set(newState[currentMainCategory]);
            if (currentSet.has(subCategoryId)) {
                currentSet.delete(subCategoryId);
            } else {
                currentSet.add(subCategoryId);
            }
            newState[currentMainCategory] = currentSet;
            return newState;
        });
    };

    // 적용
    const handleApply = () => {
        const result: SelectedCategory[] = [];

        // 모든 대카테고리에 대해 선택된 소카테고리들을 조합
        Object.entries(selectedSubCategoriesByMain).forEach(
            ([mainKey, subIds]) => {
                const mainCategoryKey = mainKey as InterestCategory;
                const categoryLabel = CATEGORY_LABELS.find(
                    (cat) => cat.key === mainCategoryKey
                );

                if (categoryLabel && subIds.size > 0) {
                    subIds.forEach((subId) => {
                        const subTag = INTEREST_TAGS.find(
                            (tag) =>
                                tag.id === subId &&
                                tag.category === mainCategoryKey
                        );
                        if (subTag) {
                            result.push({
                                mainCategory: categoryLabel.value,
                                subCategory: subTag.label,
                            });
                        }
                    });
                }
            }
        );

        if (result.length === 0) {
            return;
        }

        onApply(result);
        onClose();
    };

    // 최소 하나의 소카테고리가 선택되어야 함
    const isFormValid = Object.values(selectedSubCategoriesByMain).some(
        (subIds) => subIds.size > 0
    );

    return (
        <PortalModal
            visible={visible}
            title="카테고리"
            onRequestClose={onClose}
            animationType="slide"
        >
            <View style={styles.container}>
                <View style={styles.contentContainer}>
                    {/* 대카테고리 선택 (라디오) - 왼쪽 */}
                    <View style={styles.leftSection}>
                        <Text style={styles.sectionTitle}>대카테고리</Text>
                        <ScrollView
                            style={styles.scrollView}
                            contentContainerStyle={styles.scrollContent}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={styles.mainCategoryList}>
                                {CATEGORY_LABELS.map((category) => {
                                    const hasSelectedSubs =
                                        (selectedSubCategoriesByMain[
                                            category.key
                                        ]?.size || 0) > 0;
                                    return (
                                        <Pressable
                                            key={category.key}
                                            style={[
                                                styles.mainCategoryItem,
                                                currentMainCategory ===
                                                    category.key &&
                                                    styles.mainCategoryItemSelected,
                                            ]}
                                            onPress={() => {
                                                setCurrentMainCategory(
                                                    category.key
                                                );
                                            }}
                                        >
                                            <Radio
                                                selected={
                                                    currentMainCategory ===
                                                    category.key
                                                }
                                            />
                                            <Text
                                                style={[
                                                    styles.mainCategoryLabel,
                                                    currentMainCategory ===
                                                        category.key &&
                                                        styles.mainCategoryLabelSelected,
                                                ]}
                                            >
                                                {category.value}
                                            </Text>
                                            {hasSelectedSubs && (
                                                <View style={styles.badge}>
                                                    <Text
                                                        style={styles.badgeText}
                                                    >
                                                        {selectedSubCategoriesByMain[
                                                            category.key
                                                        ]?.size || 0}
                                                    </Text>
                                                </View>
                                            )}
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </ScrollView>
                    </View>

                    {/* 소카테고리 선택 (체크박스) - 오른쪽 */}
                    {currentMainCategory && (
                        <View style={styles.rightSection}>
                            <Text style={styles.sectionTitle}>소카테고리</Text>
                            <ScrollView
                                style={styles.scrollView}
                                contentContainerStyle={styles.scrollContent}
                                showsVerticalScrollIndicator={false}
                            >
                                <View style={styles.subCategoryList}>
                                    {currentSubCategories.map((tag) => {
                                        const isSelected =
                                            currentSelectedSubCategories.has(
                                                tag.id
                                            );
                                        return (
                                            <Pressable
                                                key={tag.id}
                                                style={[
                                                    styles.subCategoryItem,
                                                    isSelected &&
                                                        styles.subCategoryItemSelected,
                                                ]}
                                                onPress={() =>
                                                    toggleSubCategory(tag.id)
                                                }
                                            >
                                                <Checkbox
                                                    checked={isSelected}
                                                />
                                                <Text
                                                    style={[
                                                        styles.subCategoryLabel,
                                                        isSelected &&
                                                            styles.subCategoryLabelSelected,
                                                    ]}
                                                >
                                                    {tag.label}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            </ScrollView>
                        </View>
                    )}
                </View>

                {/* 하단 버튼 */}
                <View
                    style={[
                        styles.bottomContainer,
                        { paddingBottom: Math.max(insets.bottom, Spacing.lg) },
                    ]}
                >
                    <Button
                        title="카테고리 선택 완료"
                        onPress={handleApply}
                        variant="fill"
                        color={isFormValid ? "primary" : "extra"}
                        size="large"
                        disabled={!isFormValid}
                    />
                </View>
            </View>
        </PortalModal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    contentContainer: {
        flex: 1,
        flexDirection: "row",
    },
    leftSection: {
        flex: 1,
        borderRightWidth: 1,
        borderRightColor: Colors.extra[200],
        padding: Spacing.lg,
    },
    rightSection: {
        flex: 1,
        padding: Spacing.lg,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    sectionTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        marginBottom: Spacing.md,
    },
    mainCategoryList: {
        gap: Spacing.md,
    },
    mainCategoryItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.md,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.sm,
        borderRadius: 8,
    },
    mainCategoryItemSelected: {
        backgroundColor: Colors.primary[100],
    },
    mainCategoryLabel: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
    },
    mainCategoryLabelSelected: {
        color: Colors.primary[300],
        fontWeight: "600",
    },
    subCategoryList: {
        gap: Spacing.md,
    },
    subCategoryItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.md,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.sm,
        borderRadius: 8,
    },
    subCategoryItemSelected: {
        backgroundColor: Colors.primary[100],
    },
    subCategoryLabel: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
    },
    subCategoryLabelSelected: {
        color: Colors.primary[300],
        fontWeight: "600",
    },
    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.lg,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
    badge: {
        backgroundColor: Colors.primary[300],
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 6,
        marginLeft: "auto",
    },
    badgeText: {
        ...Typography.caption,
        color: Colors.white,
        fontWeight: "600",
    },
});
