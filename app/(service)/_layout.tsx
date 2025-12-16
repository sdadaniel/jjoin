import { ScreenStyles } from "@/constants/designTokens";
import { Stack } from "expo-router";

export default function ServiceLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                // 모든 화면에 공통으로 흰색 배경 적용
                contentStyle: ScreenStyles.contentStyle,
            }}
            initialRouteName="(tabs)"
        >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="profile" />
        </Stack>
    );
}
