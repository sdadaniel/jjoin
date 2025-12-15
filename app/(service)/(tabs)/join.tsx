import { SegmentedTabBar, Title } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function JoinPlaceholder() {
    useAuthGuard({ requireAuth: true });
    const [activeTab, setActiveTab] = useState<"joined" | "created">("joined");

    return (
        <View style={styles.container}>
            <Title text="내 쪼인" style={styles.title} />
            <View style={styles.tabs}>
                <SegmentedTabBar
                    tabs={[
                        { key: "joined", label: "가입한 쪼인" },
                        { key: "created", label: "만든 쪼인" },
                    ]}
                    activeKey={activeTab}
                    onTabPress={(key) => setActiveTab(key)}
                />
            </View>
            <Text style={styles.title}>내 쪼인 준비 중이에요</Text>
            <Text style={styles.subtitle}>곧 기능이 연결될 예정입니다.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.extra[100],
        gap: 12,
    },
    tabs: {
        width: "100%",
    },
    title: {
        ...Typography.h3,
        color: Colors.extra[700],
        textAlign: "center",
    },
    subtitle: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
    },
});
