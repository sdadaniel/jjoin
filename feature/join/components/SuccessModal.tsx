/**
 * 쪼인 생성 성공 모달
 */

import { Button } from "@/components/ui";
import { PortalModal } from "@/components/ui/PortalModal";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { StyleSheet, Text, View } from "react-native";

export interface SuccessModalProps {
    visible: boolean;
    onClose: () => void;
    onWriteFirstPost: () => void;
}

export function SuccessModal({
    visible,
    onClose,
    onWriteFirstPost,
}: SuccessModalProps) {
    return (
        <PortalModal
            visible={visible}
            onRequestClose={onClose}
            animationType="fade"
        >
            <View style={styles.container}>
                <View style={styles.iconContainer}>
                    <View style={styles.iconCircle}>
                        <MaterialIcons
                            name="check"
                            size={48}
                            color={Colors.primary[300]}
                        />
                    </View>
                </View>
                <Text style={styles.message}>쪼인 생성이 완료되었어요!</Text>
                <View style={styles.buttonContainer}>
                    <Button
                        title="닫기"
                        onPress={onClose}
                        variant="line"
                        color="extra"
                        size="large"
                        style={styles.button}
                    />
                    <Button
                        title="첫 게시글 작성하기"
                        onPress={onWriteFirstPost}
                        variant="fill"
                        color="primary"
                        size="large"
                        style={styles.button}
                    />
                </View>
            </View>
        </PortalModal>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: Spacing.xl,
        gap: Spacing.xl,
        alignItems: "center",
    },
    iconContainer: {
        marginBottom: Spacing.md,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary[100],
        alignItems: "center",
        justifyContent: "center",
    },
    message: {
        ...Typography.h3,
        color: Colors.extra[700],
        textAlign: "center",
    },
    buttonContainer: {
        flexDirection: "row",
        gap: Spacing.md,
        width: "100%",
    },
    button: {
        flex: 1,
    },
});
