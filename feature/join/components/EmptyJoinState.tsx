import { Button } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

export interface EmptyJoinStateProps {
    message: string;
    buttonTitle: string;
    onPress: () => void;
    height?: number;
}

export function EmptyJoinState({
    message,
    buttonTitle,
    onPress,
    height,
}: EmptyJoinStateProps) {
    const messageLines = message.split("\\n");

    const containerStyle: ViewStyle = height
        ? { ...styles.emptyInner, height, flex: undefined }
        : styles.emptyInner;

    return (
        <View style={containerStyle}>
            <View style={styles.messageContainer}>
                {messageLines.map((line, index) => (
                    <Text key={index} style={styles.emptyMessage}>
                        {line}
                    </Text>
                ))}
            </View>
            <Button
                title={buttonTitle}
                onPress={onPress}
                variant="line"
                color="extra"
                size="medium"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    emptyInner: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: Spacing.lg,
    },
    messageContainer: {
        alignItems: "center",
    },
    emptyMessage: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
    },
});
