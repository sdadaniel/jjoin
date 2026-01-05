/**
 * 서브 카테고리 칩 컴포넌트
 * 소분류 카테고리를 가로 스크롤 가능한 칩 형태로 표시
 */

import { Chip } from "@/components/ui";
import { Spacing } from "@/constants/designTokens";
import { ScrollView, StyleSheet, View } from "react-native";

export interface SubCategory {
    id: string;
    name: string;
}

export interface SubCategoryChipsProps {
    categories: SubCategory[];
    selectedCategoryId: string;
    onCategorySelect: (categoryId: string) => void;
}

export function SubCategoryChips({
    categories,
    selectedCategoryId,
    onCategorySelect,
}: SubCategoryChipsProps) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {categories.map((category, index) => (
                <View
                    key={category.id}
                    style={index === 0 ? { marginLeft: Spacing.xl } : undefined}
                >
                    <Chip
                        label={category.name}
                        selected={selectedCategoryId === category.id}
                        variant="single"
                        onPress={() => onCategorySelect(category.id)}
                    />
                </View>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 82,
        gap: Spacing.sm,
        alignItems: "center",
    },
});
