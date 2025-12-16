import { ScreenStyles } from "@/constants/designTokens";
import { AuthProvider, ToastProvider } from "@/context";
import { PortalProvider } from "@gorhom/portal";
import { defaultConfig } from "@tamagui/config/v4";
import { TamaguiProvider, createTamagui } from "@tamagui/core";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform } from "react-native";
import "react-native-reanimated";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

// Tamagui 설정
const config = createTamagui(defaultConfig);

type Conf = typeof config;

// make imports typed
declare module "@tamagui/core" {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface TamaguiCustomConfig extends Conf {}
}

export default function RootLayout() {
    return (
        <TamaguiProvider config={config}>
            <PortalProvider>
                <AuthProvider>
                    <ToastProvider>
                        <SafeAreaProvider>
                            <SafeAreaView style={{ flex: 1 }}>
                                <KeyboardAvoidingView
                                    style={{ flex: 1 }}
                                    behavior={
                                        Platform.OS === "ios"
                                            ? "padding"
                                            : "height"
                                    }
                                >
                                    <Stack
                                        screenOptions={{
                                            headerShown: false,
                                            contentStyle:
                                                ScreenStyles.contentStyle,
                                        }}
                                        initialRouteName="(service)"
                                    >
                                        <Stack.Screen name="(service)" />
                                        <Stack.Screen name="auth/sign-in" />
                                        <Stack.Screen name="auth/sign-up" />
                                    </Stack>
                                    <StatusBar style="auto" />
                                </KeyboardAvoidingView>
                            </SafeAreaView>
                        </SafeAreaProvider>
                    </ToastProvider>
                </AuthProvider>
            </PortalProvider>
        </TamaguiProvider>
    );
}
