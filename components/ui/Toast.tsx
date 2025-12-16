/**
 * Toast 컴포넌트
 * Figma 디자인 시스템 기반 토스트 알림 컴포넌트
 */

import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, Text, View } from "react-native";

export interface ToastProps {
    message: string;
    visible: boolean;
    onHide: () => void;
    duration?: number;
}

export function Toast({
    message,
    visible,
    onHide,
    duration = 3000,
}: ToastProps) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (visible) {
            // Clear any existing timer
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            // Animate in
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();

            // Auto hide after duration
            timerRef.current = setTimeout(() => {
                Animated.parallel([
                    Animated.timing(fadeAnim, {
                        toValue: 0,
                        duration: 200,
                        useNativeDriver: true,
                    }),
                    Animated.timing(slideAnim, {
                        toValue: 20,
                        duration: 200,
                        useNativeDriver: true,
                    }),
                ]).start(() => {
                    onHide();
                });
            }, duration);

            return () => {
                if (timerRef.current) {
                    clearTimeout(timerRef.current);
                }
            };
        } else {
            // Reset animations when hidden
            fadeAnim.setValue(0);
            slideAnim.setValue(20);
        }
    }, [visible, duration, onHide, fadeAnim, slideAnim]);

    if (!visible) {
        return null;
    }

    return (
        <View style={styles.container} pointerEvents="none">
            <Animated.View
                style={[
                    styles.toastBox,
                    {
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                <Text style={styles.toastText}>{message}</Text>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "flex-end",
        paddingBottom: Platform.OS === "ios" ? 100 : 80,
        zIndex: 9999,
        pointerEvents: "none",
    },
    toastBox: {
        backgroundColor: Colors.extra[700],
        borderRadius: BorderRadius.md,
        paddingHorizontal: 16,
        paddingVertical: 12,
        minWidth: 200,
        maxWidth: "90%",
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: {
                    width: 0,
                    height: 2,
                },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    toastText: {
        ...Typography.bodyLarge,
        color: Colors.white,
        textAlign: "center",
    },
});
