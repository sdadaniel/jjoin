import { BottomTabBar, BottomTabKey } from "@/components/ui/BottomTabBar";
import { ScreenStyles } from "@/constants/designTokens";
import { Tabs } from "expo-router";

type RouteName = "home/index" | "join/index" | "profile/index";

const routeToTabKey: Record<RouteName, BottomTabKey> = {
    "home/index": "home",
    "join/index": "join",
    "profile/index": "profile",
};

const tabKeyToRoute: Record<BottomTabKey, RouteName> = {
    home: "home/index",
    join: "join/index",
    profile: "profile/index",
};

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                sceneStyle: ScreenStyles.contentStyle,
            }}
            initialRouteName="home/index"
            tabBar={({ state, navigation }) => {
                const activeRoute = state.routeNames[state.index] as RouteName;
                const activeTab = routeToTabKey[activeRoute] ?? "home";

                return (
                    <BottomTabBar
                        activeTab={activeTab}
                        onTabPress={(tab) => {
                            const targetRoute = tabKeyToRoute[tab];
                            if (targetRoute && navigation) {
                                // Expo Router Tabs에서 navigate 사용
                                navigation.navigate(targetRoute as never);
                            }
                        }}
                    />
                );
            }}
        ></Tabs>
    );
}
