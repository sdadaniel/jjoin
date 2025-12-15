import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MenuIcon } from "./icon/MenuIcon";

export type BottomTabKey = "explore" | "join" | "profile";

export interface BottomTabBarProps {
    /**
     * 현재 활성화된 탭
     */
    activeTab: BottomTabKey;
    /**
     * 탭 선택 시 호출
     */
    onTabPress?: (tab: BottomTabKey) => void;
    /**
     * 외부에서 추가 스타일 적용이 필요한 경우 사용
     */
    style?: ViewStyle;
}

const tabs: { key: BottomTabKey; label: string }[] = [
    { key: "explore", label: "탐색" },
    { key: "join", label: "내 쪼인" },
    { key: "profile", label: "프로필" },
];

export function BottomTabBar({
    activeTab,
    onTabPress,
    style,
}: BottomTabBarProps) {
    const { bottom } = useSafeAreaInsets();

    return (
        <View
            style={[
                styles.container,
                style,
                { paddingBottom: Spacing.sm + bottom },
            ]}
        >
            {tabs.map((tab) => {
                const isActive = tab.key === activeTab;
                return (
                    <Pressable
                        key={tab.key}
                        style={styles.tab}
                        onPress={() => onTabPress?.(tab.key)}
                        hitSlop={8}
                    >
                        <MenuIcon name={tab.key} active={isActive} />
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
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
        // backgroundColor: Colors.white,
        backgroundColor: "blue",
        paddingTop: Spacing.md,
        height: 72,
        paddingHorizontal: Spacing.xl,
    },
    tab: {
        flex: 1,
        alignItems: "center",
        gap: 4,
    },
    label: {
        ...Typography.bodyMedium,
    },
    labelActive: {
        color: Colors.extra[700],
    },
    labelInactive: {
        color: Colors.extra[400],
    },
});
