import { Colors, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View } from "react-native";

export default function JoinBoardPanel() {
    return (
        <View style={styles.container}>
            <Text style={styles.placeholderText}>
                게시판 기능은 준비 중입니다.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 100,
    },
    placeholderText: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
    },
});

