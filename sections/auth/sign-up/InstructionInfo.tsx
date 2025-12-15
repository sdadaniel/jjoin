import { Colors, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View } from "react-native";

interface InstructionInfoProps {
    step: 1 | 2 | 3;
}

export const InstructionInfo = ({ step }: InstructionInfoProps) => {
    const renderInstruction = () => {
        if (step === 1) {
            return (
                <Text style={styles.instructionText}>
                    쪼인 시작을 위해서는{"\n"}프로필을 완성해야해요
                </Text>
            );
        } else if (step === 2) {
            return (
                <Text style={styles.instructionText}>
                    선호하는{" "}
                    <Text style={styles.instructionHighlight}>모임유형을</Text>
                    {"\n"}모두 선택해주세요
                </Text>
            );
        } else {
            return (
                <Text style={styles.instructionText}>
                    요즘 나의{" "}
                    <Text style={styles.instructionHighlight}>관심분야를</Text>
                    {"\n"}선택해주세요
                </Text>
            );
        }
    };

    return (
        <View style={styles.instructionContainer}>{renderInstruction()}</View>
    );
};

const styles = StyleSheet.create({
    instructionContainer: {
        paddingHorizontal: 20,
        marginBottom: 40,
    },
    instructionText: {
        ...Typography.h2,
        color: Colors.extra[700],
        lineHeight: 28,
    },
    instructionHighlight: {
        ...Typography.h2,
        color: Colors.primary[300],
        lineHeight: 28,
    },
});
