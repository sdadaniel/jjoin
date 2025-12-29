/**
 * 회원가입 화면
 * react-hook-form과 FormProvider를 사용한 리팩토링 버전
 */

import { Header } from "@/components/layout";
import { Colors } from "@/constants/designTokens";
import {
    SignUpContent,
    SignUpFooter,
} from "@/sections/auth/sign-up/components";
import { useSignUpSteps } from "@/sections/auth/sign-up/hook/useSignUpSteps";
import useSignup from "@/sections/auth/sign-up/hook/useSignup";
import {
    SignUpFormValues,
    signUpSchema,
} from "@/sections/auth/sign-up/schemas/signUpSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRoute } from "@react-navigation/native";
import { useCallback } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";

const defaultValues: SignUpFormValues = {
    nickname: "",
    gender: null,
    birthDate: "",
    selectedRegions: [],
    profileImage: null,
    selectedDate: new Date(2000, 0, 1),
    meetingForm: null,
    meetingFrequency: null,
    meetingAtmosphere: null,
    selectedInterests: [],
};

const SignUpScreenContent = () => {
    const route = useRoute();
    const { uuid } = route.params as { uuid: string };

    const { onSubmit, loading } = useSignup(uuid);
    const form = useForm<SignUpFormValues>({
        resolver: yupResolver(signUpSchema) as any,
        defaultValues,
        mode: "onChange",
        reValidateMode: "onChange",
    });
    const {
        handleSubmit,
        formState: { errors },
    } = form;

    const { currentStep, isStepValid, goToNextStep, onBackPress, title } =
        useSignUpSteps(form);

    const handleNext = useCallback(async () => {
        if (currentStep === 3) {
            handleSubmit(onSubmit)();
        } else {
            await goToNextStep();
        }
    }, [currentStep, handleSubmit, onSubmit, goToNextStep]);

    return (
        <FormProvider {...form}>
            <View style={styles.container}>
                <Header title={title} onBackPress={onBackPress} />

                <SignUpContent currentStep={currentStep} />

                <SignUpFooter
                    currentStep={currentStep}
                    isStepValid={isStepValid}
                    loading={loading}
                    onNext={handleNext}
                />
            </View>
        </FormProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
});

export default SignUpScreenContent;
