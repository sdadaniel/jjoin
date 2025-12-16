/**
 * 카테고리 선택 모달 컴포넌트
 * 대카테고리(라디오)와 소카테고리(체크박스) 선택
 */

import { Button } from "@/components/ui";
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

export interface CategorySelectModalProps {
    visible: boolean;
    selectedCategory: string | null; // 영어 카테고리 ID
    onClose: () => void;
    onApply: (categoryId: string) => void; // 영어 카테고리 ID 반환
}

export function CategorySelectModal({
    visible,
    selectedCategory: initialSelectedCategory,
    onClose,
    onApply,
}: CategorySelectModalProps) {
    const insets = useSafeAreaInsets();
    // 현재 보고 있는 대카테고리 (UI용 - 오른쪽 패널 표시용)
    const [currentMainCategory, setCurrentMainCategory] =
        useState<InterestCategory>("exercise");
    // 선택된 소카테고리 ID (단일 값)
    const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<
        string | null
    >(initialSelectedCategory);

    // 모달이 열릴 때 초기 선택값 복원
    useEffect(() => {
        if (visible) {
            setSelectedSubCategoryId(initialSelectedCategory);
            // 선택된 카테고리가 있으면 해당 대카테고리로 이동
            if (initialSelectedCategory) {
                const selectedTag = INTEREST_TAGS.find(
                    (tag) => tag.id === initialSelectedCategory
                );
                if (selectedTag) {
                    setCurrentMainCategory(selectedTag.category);
                } else {
                    setCurrentMainCategory("exercise");
                }
            } else {
                setCurrentMainCategory("exercise");
            }
        }
    }, [visible, initialSelectedCategory]);

    // 현재 보고 있는 대카테고리의 소카테고리 목록
    const currentSubCategories = INTEREST_TAGS.filter(
        (tag) => tag.category === currentMainCategory
    );

    // 소카테고리 선택/해제 (단일 선택)
    const toggleSubCategory = (subCategoryId: string) => {
        if (selectedSubCategoryId === subCategoryId) {
            // 이미 선택된 것을 다시 클릭하면 해제
            setSelectedSubCategoryId(null);
        } else {
            // 새로운 것을 선택
            setSelectedSubCategoryId(subCategoryId);
        }
    };

    // 적용
    const handleApply = () => {
        if (!selectedSubCategoryId) {
            return;
        }

        onApply(selectedSubCategoryId);
        onClose();
    };

    // 하나의 소카테고리가 선택되어야 함
    const isFormValid = selectedSubCategoryId !== null;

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
                                    // 현재 대카테고리에 선택된 소카테고리가 있는지 확인
                                    const hasSelectedSub =
                                        selectedSubCategoryId &&
                                        INTEREST_TAGS.find(
                                            (tag) =>
                                                tag.id === selectedSubCategoryId
                                        )?.category === category.key;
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
                                            {hasSelectedSub && (
                                                <View style={styles.badge}>
                                                    <Text
                                                        style={styles.badgeText}
                                                    >
                                                        ✓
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
                                            selectedSubCategoryId === tag.id;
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
                                                <Radio selected={isSelected} />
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
