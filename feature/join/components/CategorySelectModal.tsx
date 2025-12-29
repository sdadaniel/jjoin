/**
 * 카테고리 선택 모달 컴포넌트
 * 대카테고리(라디오)와 소카테고리(체크박스) 선택
 */

import { Button } from "@/components/ui";
import { PortalModal } from "@/components/ui/PortalModal";
import { Radio } from "@/components/ui/Radio";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { useCategories } from "@/hooks/useCategories";
import { Category } from "@/store/categoriesStore";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface CategorySelectModalProps {
    visible: boolean;
    selectedCategory: number | null; // 카테고리 ID
    onClose: () => void;
    onApply: (categoryId: number) => void; // 카테고리 ID 반환
}

export function CategorySelectModal({
    visible,
    selectedCategory: initialSelectedCategory,
    onClose,
    onApply,
}: CategorySelectModalProps) {
    const insets = useSafeAreaInsets();
    const { categories } = useCategories();

    // 현재 보고 있는 대카테고리 (UI용 - 오른쪽 패널 표시용)
    const [currentMainCategory, setCurrentMainCategory] = useState<string>("");
    // 선택된 소카테고리 (단일 값)
    const [selectedSubCategory, setSelectedSubCategory] =
        useState<Category | null>(null);

    // 카테고리별로 그룹화
    const categoriesByMainCategory = useMemo(() => {
        if (!categories || categories.length === 0) {
            return {};
        }

        const grouped: Record<string, Category[]> = {};

        categories.forEach((category) => {
            const firstDepth = category.first_depth || category.name || "";
            if (!grouped[firstDepth]) {
                grouped[firstDepth] = [];
            }
            grouped[firstDepth].push(category);
        });

        return grouped;
    }, [categories]);

    // 모든 대카테고리 목록 (중복 제거)
    const mainCategories = useMemo(() => {
        return Array.from(
            new Set(
                categories?.map((cat) => cat.first_depth || cat.name || "") ||
                    []
            )
        );
    }, [categories]);

    // 현재 보고 있는 대카테고리의 소카테고리 목록
    const currentSubCategories = useMemo(() => {
        if (
            !currentMainCategory ||
            !categoriesByMainCategory[currentMainCategory]
        ) {
            return [];
        }
        return categoriesByMainCategory[currentMainCategory];
    }, [currentMainCategory, categoriesByMainCategory]);

    // 모달이 열릴 때 초기 선택값 복원
    useEffect(() => {
        if (visible) {
            // 첫 번째 대카테고리를 기본값으로 설정
            if (mainCategories.length > 0 && !currentMainCategory) {
                setCurrentMainCategory(mainCategories[0]);
            }

            // 선택된 카테고리가 있으면 해당 카테고리 찾기
            if (initialSelectedCategory && categories) {
                const selectedCategory = categories.find(
                    (cat) => cat.id === initialSelectedCategory
                );
                if (selectedCategory) {
                    const firstDepth =
                        selectedCategory.first_depth ||
                        selectedCategory.name ||
                        "";
                    setCurrentMainCategory(firstDepth);
                    setSelectedSubCategory(selectedCategory);
                } else {
                    setSelectedSubCategory(null);
                }
            } else {
                setSelectedSubCategory(null);
            }
        }
    }, [
        visible,
        initialSelectedCategory,
        categories,
        mainCategories,
        currentMainCategory,
    ]);

    // 소카테고리 선택/해제 (단일 선택)
    const toggleSubCategory = (category: Category) => {
        if (selectedSubCategory?.id === category.id) {
            // 이미 선택된 것을 다시 클릭하면 해제
            setSelectedSubCategory(null);
        } else {
            // 새로운 것을 선택
            setSelectedSubCategory(category);
        }
    };

    // 적용
    const handleApply = () => {
        if (!selectedSubCategory) {
            return;
        }

        onApply(selectedSubCategory.id);
        onClose();
    };

    // 하나의 소카테고리가 선택되어야 함
    const isFormValid = selectedSubCategory !== null;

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
                        <ScrollView
                            style={styles.scrollView}
                            contentContainerStyle={styles.scrollContent}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={styles.mainCategoryList}>
                                {mainCategories.map((category) => {
                                    return (
                                        <Pressable
                                            key={category}
                                            style={[
                                                styles.mainCategoryItem,
                                                currentMainCategory ===
                                                    category &&
                                                    styles.mainCategoryItemSelected,
                                            ]}
                                            onPress={() => {
                                                setCurrentMainCategory(
                                                    category
                                                );
                                            }}
                                        >
                                            <Text
                                                style={[
                                                    styles.mainCategoryLabel,
                                                    currentMainCategory ===
                                                        category &&
                                                        styles.mainCategoryLabelSelected,
                                                ]}
                                            >
                                                {category}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </ScrollView>
                    </View>

                    {/* 소카테고리 선택 (체크박스) - 오른쪽 */}
                    {currentMainCategory && (
                        <View style={styles.rightSection}>
                            <ScrollView
                                style={styles.scrollView}
                                contentContainerStyle={styles.scrollContent}
                                showsVerticalScrollIndicator={false}
                            >
                                <View style={styles.subCategoryList}>
                                    {currentSubCategories.map((category) => {
                                        const isSelected =
                                            selectedSubCategory?.id ===
                                            category.id;
                                        const displayName =
                                            category.second_depth ||
                                            category.name ||
                                            "";
                                        return (
                                            <Pressable
                                                key={category.id}
                                                style={[styles.subCategoryItem]}
                                                onPress={() =>
                                                    toggleSubCategory(category)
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
                                                    {displayName}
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
    },
    rightSection: {
        flex: 1,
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
        paddingVertical: 12,
        paddingHorizontal: 20,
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
        paddingVertical: 12,
        paddingHorizontal: 20,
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
