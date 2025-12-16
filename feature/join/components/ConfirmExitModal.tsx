/**
 * 뒤로가기 확인 모달 컴포넌트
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
            title="작성 중인 내용이 있어요"
            showHeader={true}
        >
            <View style={styles.container}>
                <Text style={styles.message}>
                    작성 중인 내용이 저장되지 않습니다.{"\n"}
                    정말 나가시겠어요?
                </Text>
                <View style={styles.buttonContainer}>
                    <Button
                        title="취소"
                        onPress={onClose}
                        variant="line"
                        color="extra"
                        size="large"
                        style={styles.cancelButton}
                    />
                    <Button
                        title="나가기"
                        onPress={onConfirm}
                        variant="fill"
                        color="primary"
                        size="large"
                        style={styles.confirmButton}
                    />
                </View>
            </View>
        </PortalModal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: Spacing.lg,
        justifyContent: "space-between",
    },
    message: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
        textAlign: "center",
        marginTop: 40,
    },
    buttonContainer: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 20,
    },
    cancelButton: {
        flex: 1,
    },
    confirmButton: {
        flex: 1,
    },
});
