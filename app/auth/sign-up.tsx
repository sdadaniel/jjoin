import { Header } from "@/components/layout";
import { Button, ProgressIndicator, Spacer } from "@/components/ui";
import { Colors } from "@/constants/designTokens";
import {
    SignUpProvider,
    useSignUp,
} from "@/sections/auth/sign-up/context/SignUpContext";
import { InstructionInfo } from "@/sections/auth/sign-up/InstructionInfo";
import { SignUpStep1 } from "@/sections/auth/sign-up/SignUpStep1";
import { SignUpStep2 } from "@/sections/auth/sign-up/SignUpStep2";
import { SignUpStep3 } from "@/sections/auth/sign-up/SignUpStep3";
import { useRoute } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useCallback, useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

const SignUpScreenContent = () => {
    const router = useRouter();
    const route = useRoute();
    const { uuid } = route.params as { uuid: string };

    const {
        currentStep,
        goToNextStep,
        goToPreviousStep,
        isFormValid,
        loading,
        handleSubmit,
    } = useSignUp();

    const handleNext = async () => {
        if (currentStep === 3) {
            await handleSubmit({ uuid });
        } else {
            goToNextStep();
        }
    };

    const title = useMemo(() => {
        return currentStep === 1
            ? "기본 정보"
            : currentStep === 2
            ? "모임유형"
            : "추가 정보";
    }, [currentStep]);

    const onBackPress = useCallback(() => {
        if (currentStep === 1) {
            router.back();
        } else {
            goToPreviousStep();
        }
    }, [currentStep, router, goToPreviousStep]);

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* 헤더 */}
                <Header title={title} onBackPress={onBackPress} />

                {/* 진행 상태 표시 */}
                <View style={styles.progressContainer}>
                    <ProgressIndicator
                        totalSteps={3}
                        currentStep={currentStep}
                    />
                </View>

                {/* 안내 문구 */}
                <InstructionInfo step={currentStep as 1 | 2 | 3} />

                <View style={styles.content}>
                    {currentStep === 1 && <SignUpStep1 />}
                    {currentStep === 2 && <SignUpStep2 />}
                    {currentStep === 3 && <SignUpStep3 />}
                </View>
                <Spacer size={30} />
            </ScrollView>

            {/* 하단 버튼 */}
            <View style={styles.bottomContainer}>
                <Button
                    title={currentStep === 3 ? "프로필 설정 완료" : "다음"}
                    onPress={handleNext}
                    variant="fill"
                    color={isFormValid ? "primary" : "extra"}
                    size="large"
                    disabled={!isFormValid || loading}
                    loading={loading}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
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
    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,

        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
});

const SignUpScreen = () => {
    return (
        <SignUpProvider>
            <SignUpScreenContent />
        </SignUpProvider>
    );
};

export default SignUpScreen;
