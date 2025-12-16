import { Colors, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View } from "react-native";

export default function JoinedJoinsPanel() {
    return (
        <View style={styles.container}>
            <Text>가입한거</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {},
    subtitle: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
    },
});
