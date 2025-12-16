import { Colors, Typography } from "@/constants/designTokens";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";

export type SegmentedTabKey<T extends string = string> = T;

export type SegmentedTabItem<T extends string = string> = {
    key: SegmentedTabKey<T>;
    label: string;
    disabled?: boolean;
};

export type SegmentedTabBarProps<T extends string = string> = {
    /**
     * 탭 목록
     */
    tabs: SegmentedTabItem<T>[];
    /**
     * 활성화된 탭 key
     */
    activeKey: SegmentedTabKey<T>;
    /**
     * 탭 선택 시 호출
     */
    onTabPress?: (key: SegmentedTabKey<T>) => void;
    /**
     * 컨테이너 추가 스타일
     */
    style?: ViewStyle;
};

export default function SegmentedTabBar<T extends string = string>({
    tabs,
    activeKey,
    onTabPress,
    style,
}: SegmentedTabBarProps<T>) {
    return (
        <>
            <View style={[styles.container, style]}>
                {tabs.map((tab) => {
                    const isActive = tab.key === activeKey;
                    return (
                        <Pressable
                            key={tab.key}
                            style={({ pressed }) => [
                                styles.tab,
                                isActive
                                    ? styles.tabActive
                                    : styles.tabInactive,
                                pressed && !isActive
                                    ? styles.tabPressed
                                    : undefined,
                            ]}
                            onPress={() => {
                                if (!tab.disabled) {
                                    onTabPress?.(tab.key);
                                }
                            }}
                            accessibilityRole="button"
                            accessibilityState={{
                                selected: isActive,
                                disabled: tab.disabled,
                            }}
                            disabled={tab.disabled}
                            hitSlop={8}
                        >
                            <Text
                                style={[
                                    styles.label,
                                    isActive
                                        ? styles.labelActive
                                        : styles.labelInactive,
                                ]}
                            >
                                {tab.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
    },
    tab: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 12,
        paddingHorizontal: 55,
        borderBottomColor: Colors.extra[300],
        borderBottomWidth: 1,
    },
    tabActive: {
        borderBottomColor: Colors.extra[700],
        borderBottomWidth: 2,
    },
    tabInactive: {
        borderBottomColor: Colors.extra[300],
        borderBottomWidth: 1,
    },
    tabPressed: {
        opacity: 0.8,
    },
    label: {
        ...Typography.bodyLarge,
    },
    labelActive: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
    },
    labelInactive: {
        color: Colors.extra[400],
    },
});
