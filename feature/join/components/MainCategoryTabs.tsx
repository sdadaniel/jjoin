/**
 * 메인 카테고리 탭바 컴포넌트
 * 대분류 카테고리를 가로 스크롤 가능한 탭 형태로 표시
 */

import {
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

export interface MainCategory {
    id: string;
    name: string;
}

export interface MainCategoryTabsProps {
    categories: MainCategory[];
    selectedCategoryId: string;
    onCategorySelect: (categoryId: string) => void;
}

export function MainCategoryTabs({
    categories,
    selectedCategoryId,
    onCategorySelect,
}: MainCategoryTabsProps) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.scrollView}
            contentContainerStyle={styles.container}
        >
            {categories.map((category) => {
                const isSelected = selectedCategoryId === category.id;
                return (
                    <Pressable
                        key={category.id}
                        onPress={() => onCategorySelect(category.id)}
                        style={[
                            styles.tab,
                            isSelected && styles.tabSelected,
                        ]}
                    >
                        <Text
                            style={[
                                styles.text,
                                isSelected && styles.textSelected,
                            ]}
                        >
                            {category.name}
                        </Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.extra[300],
        alignSelf: "flex-start",
    },
    container: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: 0,
        flexGrow: 0,
    },
    tab: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderBottomWidth: 0,
    },
    tabSelected: {
        borderBottomWidth: 2,
        borderBottomColor: Colors.extra[700],
    },
    text: {
        ...Typography.bodyLarge,
        color: Colors.extra[400],
    },
    textSelected: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        fontWeight: "600",
    },
});
