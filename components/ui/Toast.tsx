/**
 * Toast 컴포넌트 (Tamagui 기반)
 * Figma 디자인 시스템 기반 토스트 알림 컴포넌트
 */

import { Colors, Typography, BorderRadius } from "@/constants/designTokens";
import { useEffect, useRef } from "react";
import { styled, YStack, Text, AnimatePresence } from "tamagui";

export interface ToastProps {
    message: string;
    visible: boolean;
    onHide: () => void;
    duration?: number;
}

const ToastContainer = styled(YStack, {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 9999,
});

const ToastBox = styled(YStack, {
    backgroundColor: Colors.extra[700],
    borderRadius: BorderRadius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 200,
    maxWidth: "90%",
});

const ToastText = styled(Text, {
    fontSize: Typography.bodyMedium.fontSize,
    lineHeight: Typography.bodyMedium.lineHeight,
    fontWeight: Typography.bodyMedium.fontWeight,
    color: Colors.white,
    textAlign: "center",
});

export function Toast({
    message,
    visible,
    onHide,
    duration = 3000,
}: ToastProps) {
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (visible) {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            timerRef.current = setTimeout(() => {
                onHide();
            }, duration);

            return () => {
                if (timerRef.current) {
                    clearTimeout(timerRef.current);
                }
            };
        }
    }, [visible, duration, onHide]);

    return (
        <AnimatePresence>
            {visible && (
                <ToastContainer
                    animation="quick"
                    enterStyle={{
                        opacity: 0,
                        y: -20,
                    }}
                    exitStyle={{
                        opacity: 0,
                        y: -20,
                    }}
                    opacity={1}
                    y={0}
                >
                    <ToastBox>
                        <ToastText>{message}</ToastText>
                    </ToastBox>
                </ToastContainer>
            )}
        </AnimatePresence>
    );
}
