/**
 * 확인 모달 컴포넌트
 * 확인/취소 버튼이 있는 모달
 */

import { Button } from "@/components/ui/Button";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import React from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";

export interface ConfirmModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    content?: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: "fill" | "line";
    cancelVariant?: "fill" | "line";
    confirmColor?: "primary" | "extra";
    cancelColor?: "primary" | "extra";
    confirmButtonFlex?: number;
    cancelButtonFlex?: number;
}

export function ConfirmModal({
    visible,
    onClose,
    onConfirm,
    content,
    confirmText = "확인",
    cancelText = "취소",
    confirmVariant = "fill",
    cancelVariant = "line",
    confirmColor = "primary",
    cancelColor = "primary",
    confirmButtonFlex = 1,
    cancelButtonFlex = 1,
}: ConfirmModalProps) {
    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable
                    style={styles.modalContainer}
                    onPress={(e) => e.stopPropagation()}
                >
                    <View style={styles.content}>{content}</View>
                    <View style={styles.buttonContainer}>
                        <View style={{ flex: cancelButtonFlex }}>
                            <Button
                                title={cancelText}
                                onPress={onClose}
                                variant={cancelVariant}
                                color={cancelColor}
                                size="large"
                            />
                        </View>
                        <View style={{ flex: confirmButtonFlex }}>
                            <Button
                                title={confirmText}
                                onPress={onConfirm}
                                variant={confirmVariant}
                                color={confirmColor}
                                size="large"
                                style={{ width: "100%" }}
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
        paddingHorizontal: Spacing.xl,
    },
    modalContainer: {
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        width: "100%",
        maxWidth: 320,
        paddingHorizontal: Spacing.xl,
        paddingTop: 32,
        paddingBottom: Spacing.lg,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    content: {
        marginBottom: 18,
    },
    contentContainer: {
        width: "100%",
    },
    contentText: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        textAlign: "center",
        lineHeight: 22,
    },
    buttonContainer: {
        flexDirection: "row",
        gap: 8,
    },
});
