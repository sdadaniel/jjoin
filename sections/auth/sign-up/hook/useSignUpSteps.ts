import { SignUpFormValues } from "@/sections/auth/sign-up/schemas/signUpSchema";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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
    const [stepValidationResult, setStepValidationResult] =
        useState<boolean>(false);
    const { trigger, watch, getValues } = form;

    // 현재 단계의 필드들을 메모이제이션
    const fieldsToValidate = useMemo(
        () => STEP_FIELDS[currentStep],
        [currentStep]
    );

    // 현재 단계의 필드들을 watch로 감시
    const watchedValues = watch(fieldsToValidate);

    // 값이 변경될 때마다 실시간으로 validation 실행
    useEffect(() => {
        const validateStep = async () => {
            const isValid = await trigger(fieldsToValidate);
            setStepValidationResult(isValid);
        };

        validateStep();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(watchedValues), currentStep, trigger]);

    // 단계별 유효성 검사 (trigger 결과와 값 존재 여부 확인)
    const isStepValid = useMemo<boolean>(() => {
        // trigger 결과가 false면 invalid
        if (!stepValidationResult) {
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
    }, [stepValidationResult, fieldsToValidate, getValues]);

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
