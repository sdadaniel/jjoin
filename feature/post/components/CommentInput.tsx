import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { StyleSheet, TextInput, View } from "react-native";

interface CommentInputProps {
    value: string;
    onChangeText: (text: string) => void;
    onSubmit?: () => void;
    placeholder?: string;
}

export function CommentInput({
    value,
    onChangeText,
    onSubmit,
    placeholder = "댓글을 작성해보세요",
}: CommentInputProps) {
    return (
        <View style={styles.commentInputContainer}>
            <View style={styles.commentInputWrapper}>
                <TextInput
                    placeholder={placeholder}
                    placeholderTextColor={Colors.extra[400]}
                    value={value}
                    onChangeText={onChangeText}
                    style={styles.commentInput}
                    multiline={false}
                    onSubmitEditing={onSubmit}
                    returnKeyType="send"
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    commentInputContainer: {
        gap: Spacing.sm,
    },
    commentInputWrapper: {
        backgroundColor: Colors.extra[100],
        borderWidth: 1,
        borderColor: Colors.extra[200],
        borderRadius: BorderRadius.sm,
        paddingHorizontal: Spacing.lg,
        height: 52,
        justifyContent: "center",
    },
    commentInput: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
        padding: 0,
        margin: 0,
    },
});
