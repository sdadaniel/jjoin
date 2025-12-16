/**
 * 가입한 쪼인 목록 패널 컴포넌트
 */

import { Colors, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View } from "react-native";

export function JoinedJoinsPanel() {
    return (
        <View style={styles.container}>
            <Text style={styles.subtitle}>가입한거</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    subtitle: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
    },
});
