import {
    GlobalConfirmModal,
    GlobalLoadingIndicator,
} from "@/components/ui";
import { ScreenStyles } from "@/constants/designTokens";
import { AuthProvider, ToastProvider } from "@/context";
import { PortalHost, PortalProvider } from "@gorhom/portal";
import { defaultConfig } from "@tamagui/config/v4";
import { TamaguiProvider, createTamagui } from "@tamagui/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { KeyboardAvoidingView, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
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

const queryClient = new QueryClient();
export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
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
                                        <QueryClientProvider
                                            client={queryClient}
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
                                        </QueryClientProvider>
                                        <StatusBar style="auto" />
                                    </KeyboardAvoidingView>
                                </SafeAreaView>
                            </SafeAreaProvider>
                        </ToastProvider>
                    </AuthProvider>
                    <PortalHost name="loading" />
                    <PortalHost name="toast" />
                    <GlobalLoadingIndicator />
                    <GlobalConfirmModal />
                </PortalProvider>
            </TamaguiProvider>
        </GestureHandlerRootView>
    );
}
