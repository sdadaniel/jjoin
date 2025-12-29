import { Button } from "@/components/ui";
import { Colors } from "@/constants/designTokens";
import { StyleSheet, View } from "react-native";

interface SignUpFooterProps {
    currentStep: 1 | 2 | 3;
    isStepValid: boolean;
    loading: boolean;
    onNext: () => void;
}

export const SignUpFooter = ({
    currentStep,
    isStepValid,
    loading,
    onNext,
}: SignUpFooterProps) => {
    return (
        <View style={styles.bottomContainer}>
            <Button
                title={currentStep === 3 ? "프로필 설정 완료" : "다음"}
                onPress={onNext}
                variant="fill"
                color={isStepValid ? "primary" : "extra"}
                size="large"
                disabled={!isStepValid || loading}
                loading={loading}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: Colors.white,
    },
});
