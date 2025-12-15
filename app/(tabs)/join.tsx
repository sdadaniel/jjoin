import { useAuthGuard } from "@/hooks/useAuthGuard";
import { Colors, Typography } from "@/constants/designTokens";
import { View, Text, StyleSheet } from "react-native";

export default function JoinPlaceholder() {
    useAuthGuard({ requireAuth: true });

    return (
        <View style={styles.container}>
            <Text style={styles.title}>내 쪼인 준비 중이에요</Text>
            <Text style={styles.subtitle}>곧 기능이 연결될 예정입니다.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.extra[100],
        padding: 24,
        gap: 8,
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
