import { BottomTabBar, BottomTabKey } from "@/components/ui";
import { Tabs } from "expo-router";

const routeToTab = (name: string): BottomTabKey => {
    if (name === "index") return "explore";
    if (name === "join") return "join";
    return "profile";
};

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{ headerShown: false, tabBarStyle: { height: 0 } }}
            tabBar={({ state, navigation }) => {
                const currentRoute = state.routes[state.index]?.name ?? "index";
                const activeTab = routeToTab(currentRoute);

                const handleTabPress = (tab: BottomTabKey) => {
                    const target = tab === "explore" ? "index" : tab;
                    navigation.navigate(target);
                };

                return (
                    <BottomTabBar
                        activeTab={activeTab}
                        onTabPress={handleTabPress}
                    />
                );
            }}
        >
            <Tabs.Screen name="index" options={{ title: "탐색" }} />
            <Tabs.Screen name="join" options={{ title: "내 쪼인" }} />
            <Tabs.Screen name="profile" options={{ title: "프로필" }} />
        </Tabs>
    );
}
