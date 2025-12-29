import { ProgressIndicator, Spacer } from "@/components/ui";
import { InstructionInfo } from "@/sections/auth/sign-up/InstructionInfo";
import { SignUpStep1 } from "@/sections/auth/sign-up/SignUpStep1";
import { SignUpStep2 } from "@/sections/auth/sign-up/SignUpStep2";
import { SignUpStep3 } from "@/sections/auth/sign-up/SignUpStep3";
import { ScrollView, StyleSheet, View } from "react-native";

interface SignUpContentProps {
    currentStep: 1 | 2 | 3;
}

export const SignUpContent = ({ currentStep }: SignUpContentProps) => {
    return (
        <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
        >
            {/* 진행 상태 표시 */}
            <View style={styles.progressContainer}>
                <ProgressIndicator totalSteps={3} currentStep={currentStep} />
            </View>

            {/* 안내 문구 */}
            <InstructionInfo step={currentStep} />

            <View style={styles.content}>
                {currentStep === 1 && <SignUpStep1 />}
                {currentStep === 2 && <SignUpStep2 />}
                {currentStep === 3 && <SignUpStep3 />}
            </View>
            <Spacer size={30} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 100,
    },
    progressContainer: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 8,
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 32,
    },
});
