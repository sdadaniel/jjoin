/**
 * 쪼인 생성/수정 성공 모달 컴포넌트
 */

import { Button } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

export interface SuccessModalProps {
    visible: boolean;
    onClose: () => void;
    onWriteFirstPost: () => void;
    title?: string;
    message?: string;
}

export function SuccessModal({
    visible,
    onClose,
    onWriteFirstPost,
    title = "쪼인 만들기 완료",
    message = "쪼인이 성공적으로 만들어졌어요!",
}: SuccessModalProps) {
    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable
                    style={styles.modalContainer}
                    onPress={(e) => e.stopPropagation()}
                >
                    {/* 컨텐츠 */}
                    <View style={styles.content}>
                        <View style={styles.iconContainer}>
                            <View style={styles.iconCircle}>
                                <MaterialIcons
                                    name="check"
                                    size={48}
                                    color={Colors.white}
                                />
                            </View>
                        </View>
                        <Text style={styles.message}>{message}</Text>
                    </View>

                    {/* 버튼 */}
                    <View style={styles.buttonContainer}>
                        <View style={styles.closeButtonWrapper}>
                            <Button
                                title="닫기"
                                onPress={onClose}
                                variant="line"
                                color="extra"
                                size="large"
                            />
                        </View>
                        <View style={styles.primaryButtonWrapper}>
                            <Button
                                title="첫 게시글 작성하기"
                                onPress={onWriteFirstPost}
                                variant="fill"
                                color="primary"
                                size="large"
                            />
                        </View>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContainer: {
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        width: "90%",
        maxWidth: 400,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
        overflow: "hidden",
    },
    content: {
        paddingTop: Spacing.xl * 2,
        paddingBottom: Spacing.xl,
        paddingHorizontal: Spacing.xl,
        alignItems: "center",
        justifyContent: "center",
    },
    iconContainer: {
        alignItems: "center",
        marginBottom: 24,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary[300],
        alignItems: "center",
        justifyContent: "center",
    },
    message: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        textAlign: "center",
    },
    buttonContainer: {
        flexDirection: "row",
        padding: Spacing.lg,
        gap: 12,
    },
    closeButtonWrapper: {
        flex: 1,
    },
    primaryButtonWrapper: {
        flex: 2,
    },
});
