/**
 * 관심분야 선택 모달 컴포넌트
 * Figma 디자인 기반 관심분야 선택 UI
 */

import { Chip } from "@/components/ui";
import { PortalModal } from "@/components/ui/PortalModal";
import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { useToast } from "@/context";
import { Category } from "@/store/categoriesStore";
import { useEffect, useMemo, useState } from "react";
import {
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export interface InterestSelectModalProps {
    visible: boolean;
    selectedInterests: number[]; // categoryId 배열
    categories: Category[] | null; // 카테고리 목록
    onClose: () => void;
    onApply: (categoryIds: number[]) => void; // categoryId 배열 반환
    maxInterests?: number; // 기본값: 무제한
    minInterests?: number; // 기본값: 1
}

export function InterestSelectModal({
    visible,
    selectedInterests: initialSelectedInterests,
    categories,
    onClose,
    onApply,
    maxInterests,
    minInterests = 1,
}: InterestSelectModalProps) {
    const [selectedInterests, setSelectedInterests] = useState<number[]>(
        initialSelectedInterests
    );

    const { showToast } = useToast();

    // 초기 선택 관심분야가 변경되면 내부 상태 업데이트
    useEffect(() => {
        setSelectedInterests(initialSelectedInterests);
    }, [initialSelectedInterests]);

    // 카테고리별로 관심분야 그룹화
    const interestsByCategory = useMemo(() => {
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

    // 관심분야 선택/해제
    const toggleInterest = (category: Category) => {
        const categoryId = category.id;
        if (!categoryId) return;

        const isSelected = selectedInterests.includes(categoryId);

        if (isSelected) {
            // 해제
            setSelectedInterests(
                selectedInterests.filter((id) => id !== categoryId)
            );
        } else {
            // 선택 (최대 개수 체크)
            if (maxInterests && selectedInterests.length >= maxInterests) {
                showToast(`최대 ${maxInterests}개까지 선택할 수 있어요`);
                return;
            }
            setSelectedInterests([...selectedInterests, categoryId]);
        }
    };

    // 선택 완료
    const handleApply = () => {
        // 최소 개수 검증
        if (selectedInterests.length < minInterests) {
            showToast(`최소 ${minInterests}개 이상 관심사를 선택해주세요`);
            return;
        }
        onApply(selectedInterests);
        onClose();
    };

    return (
        <>
            <PortalModal
                visible={visible}
                animationType="slide"
                transparent={false}
                onRequestClose={onClose}
                title="관심분야"
            >
                <View style={styles.container}>
                    {/* 관심분야 선택 영역 */}
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                    >
                        {Object.entries(interestsByCategory).map(
                            ([categoryName, categoryList]) => {
                                if (categoryList.length === 0) return null;

                                return (
                                    <View
                                        key={categoryName}
                                        style={styles.categorySection}
                                    >
                                        <Text style={styles.categoryTitle}>
                                            {categoryName}
                                        </Text>
                                        <View style={styles.tagsContainer}>
                                            {categoryList.map((category) => {
                                                const categoryId = category.id;
                                                if (!categoryId) return null;

                                                const isSelected =
                                                    selectedInterests.includes(
                                                        categoryId
                                                    );
                                                const label =
                                                    category.second_depth ||
                                                    category.name ||
                                                    "";

                                                return (
                                                    <Chip
                                                        key={categoryId}
                                                        label={label}
                                                        selected={isSelected}
                                                        variant="multi"
                                                        style="line"
                                                        onPress={() =>
                                                            toggleInterest(
                                                                category
                                                            )
                                                        }
                                                    />
                                                );
                                            })}
                                        </View>
                                    </View>
                                );
                            }
                        )}
                    </ScrollView>

                    {/* 하단 버튼 */}
                    <View style={styles.buttonContainer}>
                        <Pressable
                            style={[
                                styles.button,
                                selectedInterests.length === 0 &&
                                    styles.buttonDisabled,
                            ]}
                            onPress={handleApply}
                            disabled={selectedInterests.length === 0}
                        >
                            <Text
                                style={[
                                    styles.buttonText,
                                    selectedInterests.length === 0 &&
                                        styles.buttonTextDisabled,
                                ]}
                            >
                                선택 완료
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </PortalModal>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 20,
        paddingTop: Platform.OS === "ios" ? 54 : 20,
        paddingBottom: 16,
        height: 54,
        borderBottomWidth: 1,
        borderBottomColor: Colors.extra[200],
        position: "relative",
    },
    headerTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        fontWeight: "600",
    },
    closeButton: {
        position: "absolute",
        right: 20,
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 100, // 버튼 공간 확보
    },
    categorySection: {
        marginBottom: 32,
    },
    categoryTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[600],
        marginBottom: 12,
    },
    tagsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    buttonContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: Platform.OS === "ios" ? 40 : 20,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
    button: {
        height: 51,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.primary[300],
        alignItems: "center",
        justifyContent: "center",
    },
    buttonDisabled: {
        backgroundColor: Colors.extra[300],
    },
    buttonText: {
        ...Typography.bodyLarge,
        color: Colors.white,
        fontWeight: "600",
    },
    buttonTextDisabled: {
        color: Colors.extra[500],
    },
});
