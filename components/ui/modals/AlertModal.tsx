/**
 * 알림 모달 컴포넌트
 * 단일 확인 버튼이 있는 모달
 */

import { Button } from "@/components/ui/Button";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

export interface AlertModalProps {
    visible: boolean;
    onClose: () => void;
    title: string;
    message?: React.ReactNode;
    confirmText?: string;
    confirmVariant?: "fill" | "line";
    confirmColor?: "primary" | "extra";
}

export function AlertModal({
    visible,
    onClose,
    title,
    message,
    confirmText = "확인",
    confirmVariant = "fill",
    confirmColor = "primary",
}: AlertModalProps) {
    if (!visible) return null;

    const messages = Array.isArray(message)
        ? message
        : message
        ? [message]
        : [];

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
                    <View style={styles.content}>
                        <Text style={styles.title}>{title}</Text>
                        {messages.map((msg, index) => (
                            <Text key={index} style={styles.message}>
                                {msg}
                            </Text>
                        ))}
                    </View>
                    <View style={styles.buttonContainer}>
                        <Button
                            title={confirmText}
                            onPress={onClose}
                            variant={confirmVariant}
                            color={confirmColor}
                            size="large"
                        />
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
        marginBottom: 32,
        alignItems: "center",
    },
    title: {
        ...Typography.h3,
        color: Colors.extra[700],
        textAlign: "center",
        marginBottom: 16,
    },
    messageContainer: {
        marginTop: 16,
        width: "100%",
    },
    message: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        textAlign: "center",
        lineHeight: 22,
    },
    buttonContainer: {
        width: "100%",
    },
});
