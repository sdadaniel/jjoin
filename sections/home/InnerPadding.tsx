import { Spacing } from "@/constants/designTokens";
import React from "react";
import { StyleSheet, View } from "react-native";

export interface InnerPaddingProps {
    children: React.ReactNode;
}

export function InnerPadding({ children }: InnerPaddingProps) {
    return <View style={styles.innerPadding}>{children}</View>;
}

const styles = StyleSheet.create({
    innerPadding: {
        paddingHorizontal: Spacing.lg,
    },
});
