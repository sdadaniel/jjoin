/**
 * 전역 로딩 인디케이터 컴포넌트
 */

import { Colors } from "@/constants/designTokens";
import { useLoadingStore } from "@/store";
import { Portal } from "@gorhom/portal";
import { ActivityIndicator, StyleSheet, View } from "react-native";

export function GlobalLoadingIndicator() {
    const isLoading = useLoadingStore((state) => state.isLoading);

    if (!isLoading) return null;

    return (
        <Portal hostName="loading">
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <ActivityIndicator
                        size="large"
                        color={Colors.primary[300]}
                    />
                </View>
            </View>
        </Portal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.3)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
    },
    container: {
        backgroundColor: "transparent",
    },
});
