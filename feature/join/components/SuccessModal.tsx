/**
 * 쪼인 생성 성공 모달 컴포넌트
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
            title="쪼인 만들기 완료"
            showHeader={true}
        >
            <View style={styles.container}>
                <View style={styles.iconContainer}>
                    <MaterialIcons
                        name="check-circle"
                        size={64}
                        color={Colors.primary[300]}
                    />
                </View>
                <Text style={styles.message}>
                    쪼인이 성공적으로 만들어졌어요!
                </Text>
                <View style={styles.buttonContainer}>
                    <Button
                        title="첫 게시글 작성하기"
                        onPress={onWriteFirstPost}
                        variant="fill"
                        color="primary"
                        size="large"
                        style={styles.primaryButton}
                    />
                    <Button
                        title="나중에"
                        onPress={onClose}
                        variant="line"
                        color="extra"
                        size="large"
                        style={styles.secondaryButton}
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
    iconContainer: {
        alignItems: "center",
        marginTop: 40,
        marginBottom: 24,
    },
    message: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        textAlign: "center",
    },
    buttonContainer: {
        gap: 12,
        marginBottom: 20,
    },
    primaryButton: {
        width: "100%",
    },
    secondaryButton: {
        width: "100%",
    },
});
