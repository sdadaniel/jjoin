/**
 * 뒤로가기 확인 모달
 * 작성 중인 내용이 삭제될 수 있다는 경고
 */

import { Button } from "@/components/ui";
import { PortalModal } from "@/components/ui/PortalModal";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View } from "react-native";

export interface ConfirmExitModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export function ConfirmExitModal({
    visible,
    onClose,
    onConfirm,
}: ConfirmExitModalProps) {
    return (
        <PortalModal
            visible={visible}
            onRequestClose={onClose}
            animationType="fade"
        >
            <View style={styles.container}>
                <Text style={styles.message}>
                    쪼인 만들기를 완료하지 않을 시 작성중이던 내용이 삭제돼요.
                    그만하시겠어요?
                </Text>
                <View style={styles.buttonContainer}>
                    <Button
                        title="뒤로가기"
                        onPress={onConfirm}
                        variant="line"
                        color="extra"
                        size="large"
                        style={styles.button}
                    />
                    <Button
                        title="이어서 작성"
                        onPress={onClose}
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
    },
    message: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
        textAlign: "center",
        lineHeight: 24,
    },
    buttonContainer: {
        flexDirection: "row",
        gap: Spacing.md,
    },
    button: {
        flex: 1,
    },
});
