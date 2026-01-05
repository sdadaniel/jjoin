/**
 * Join 아이템 리스트 컴포넌트
 * 홈 화면의 트렌딩/관심사별 쪼인 목록에서 사용
 */

import { Spacing } from "@/constants/designTokens";
import { StyleSheet, View, ViewStyle } from "react-native";
import { JoinItem } from "../types";
import { JoinItemCard } from "./JoinItemCard";

export interface JoinItemListProps {
    items: JoinItem[];
    onItemPress: (item: JoinItem) => void;
    style?: ViewStyle;
}

export function JoinItemList({ items, onItemPress, style }: JoinItemListProps) {
    return (
        <View style={[styles.container, style]}>
            {items.map((item) => (
                <JoinItemCard
                    key={item.id}
                    item={item}
                    onPress={() => onItemPress(item)}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: Spacing.md,
    },
});
