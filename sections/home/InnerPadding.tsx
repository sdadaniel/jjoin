import { Spacing } from "@/constants/designTokens";
import { StyleSheet, View } from "react-native";
import React from "react";

export interface InnerPaddingProps {
    children: React.ReactNode;
}

export function InnerPadding({ children }: InnerPaddingProps) {
    return <View style={styles.innerPadding}>{children}</View>;
}

const styles = StyleSheet.create({
    innerPadding: {
        padding: Spacing.lg,
    },
});
