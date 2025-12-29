import { SignUpFormValues } from "@/sections/auth/sign-up/schemas/signUpSchema";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { Alert } from "react-native";

const STEP_FIELDS: Record<1 | 2 | 3, (keyof SignUpFormValues)[]> = {
    1: ["nickname", "gender", "birthDate", "selectedRegions", "profileImage"],
    2: ["meetingForm", "meetingFrequency", "meetingAtmosphere"],
    3: ["selectedInterests"],
};

export const useSignUpSteps = (form: UseFormReturn<SignUpFormValues>) => {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
    const { trigger, getValues, formState } = form;

    // 현재 단계의 필드들을 메모이제이션
    const fieldsToValidate = useMemo(
        () => STEP_FIELDS[currentStep],
        [currentStep]
    );

    // 단계별 유효성 검사 (formState.errors 기반)
    const isStepValid = useMemo<boolean>(() => {
        const { errors } = formState;

        // 현재 step의 필드들에 에러가 있는지 확인
        const hasErrors = fieldsToValidate.some((field) => errors[field]);
        if (hasErrors) {
            return false;
        }

        // 모든 필드에 값이 있는지 확인
        const values = getValues();
        return fieldsToValidate.every((field) => {
            const value = values[field];
            if (Array.isArray(value)) {
                return value.length > 0;
            }
            if (typeof value === "string") {
                return value.trim().length > 0;
            }
            return value !== null && value !== undefined;
        });
    }, [formState, fieldsToValidate, getValues]);

    const goToNextStep = useCallback(async () => {
        const fieldsToValidate = STEP_FIELDS[currentStep];
        const isValid = await trigger(fieldsToValidate);

        if (!isValid) {
            Alert.alert("입력 오류", "필수 항목을 모두 입력해주세요.");
            return;
        }

        if (currentStep < 3) {
            setCurrentStep((prev) => (prev + 1) as 1 | 2 | 3);
        }
    }, [currentStep, trigger]);

    const goToPreviousStep = useCallback(() => {
        if (currentStep > 1) {
            setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3);
        }
    }, [currentStep]);

    const onBackPress = useCallback(() => {
        if (currentStep === 1) {
            router.back();
        } else {
            goToPreviousStep();
        }
    }, [currentStep, router, goToPreviousStep]);

    const title = useMemo(() => {
        return currentStep === 1
            ? "기본 정보"
            : currentStep === 2
            ? "모임유형"
            : "추가 정보";
    }, [currentStep]);

    return {
        currentStep,
        isStepValid,
        goToNextStep,
        goToPreviousStep,
        onBackPress,
        title,
    };
};
