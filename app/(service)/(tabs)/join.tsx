import { SegmentedPanel, SegmentedTabBar, Title } from "@/components/ui";
import { Colors } from "@/constants/designTokens";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { CreatedJoinsPanel, JoinedJoinsPanel } from "@/sections/join";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

export default function JoinPlaceholder() {
    useAuthGuard({ requireAuth: true });
    const [activeTab, setActiveTab] = useState<"joined" | "created">("joined");

    return (
        <View style={styles.container}>
            <Title text="내 쪼인" />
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

            <SegmentedPanel value="joined" active={activeTab}>
                <JoinedJoinsPanel />
            </SegmentedPanel>
            <SegmentedPanel value="created" active={activeTab}>
                <CreatedJoinsPanel />
            </SegmentedPanel>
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
});
