import { BottomTabBar, BottomTabKey } from "@/components/ui/BottomTabBar";
import { ScreenStyles } from "@/constants/designTokens";
import { Tabs } from "expo-router";

type RouteName = "home" | "join" | "profile";

const routeToTabKey: Record<RouteName, BottomTabKey> = {
    home: "home",
    join: "join",
    profile: "profile",
};

const tabKeyToRoute: Record<BottomTabKey, RouteName> = {
    home: "home",
    join: "join",
    profile: "profile",
};

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                sceneStyle: ScreenStyles.contentStyle,
            }}
            initialRouteName="home"
            tabBar={({ state, navigation }) => {
                const activeRoute = state.routeNames[state.index] as RouteName;
                const activeTab = routeToTabKey[activeRoute] ?? "home";

                return (
                    <BottomTabBar
                        activeTab={activeTab}
                        onTabPress={(tab) => {
                            const targetRoute = tabKeyToRoute[tab];
                            if (targetRoute) {
                                navigation.navigate(targetRoute as never);
                            }
                        }}
                    />
                );
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: "Home",
                }}
            />
            <Tabs.Screen
                name="join"
                options={{
                    title: "Join",
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                }}
            />
        </Tabs>
    );
}
