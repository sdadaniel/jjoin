/**
 * ProgressIndicator 컴포넌트
 * 단계별 진행 상태를 표시하는 컴포넌트
 */

import { Colors } from "@/constants/designTokens";
import { StyleSheet, View } from "react-native";

export interface ProgressIndicatorProps {
    /** 전체 단계 수 */
    totalSteps: number;
    /** 현재 단계 (1부터 시작) */
    currentStep: number;
}

export function ProgressIndicator({
    totalSteps,
    currentStep,
}: ProgressIndicatorProps) {
    return (
        <View style={styles.container}>
            {Array.from({ length: totalSteps }, (_, index) => {
                const step = index + 1;
                const isActive = step === currentStep;
                return (
                    <View
                        key={step}
                        style={[styles.dot, isActive && styles.dotActive]}
                    />
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 16,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.extra[300],
    },
    dotActive: {
        backgroundColor: Colors.primary[300],
    },
});



