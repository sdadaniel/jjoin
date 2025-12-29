import {
    SignUpFormValues,
    signUpSchema,
} from "@/sections/auth/sign-up/schemas/signUpSchema";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { UseFormReturn, useWatch } from "react-hook-form";
import { Alert } from "react-native";

const STEP_FIELDS: Record<1 | 2 | 3, (keyof SignUpFormValues)[]> = {
    1: ["nickname", "gender", "birthDate", "selectedRegions", "profileImage"],
    2: ["meetingForm", "meetingFrequency", "meetingAtmosphere"],
    3: ["selectedInterests"],
};

export const useSignUpSteps = (form: UseFormReturn<SignUpFormValues>) => {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
    const { trigger, control } = form;

    // 현재 단계의 필드 값들을 watch
    const values = useWatch({
        control,
        name: STEP_FIELDS[currentStep],
    });

    // yup에서 step별 부분 스키마만 "즉시" 검증
    const stepSchema = useMemo(() => {
        const fields = STEP_FIELDS[currentStep];
        // yup의 pick은 필드명 배열을 받음
        return signUpSchema.pick(fields as any);
    }, [currentStep]);

    // 단계별 유효성 검사
    const isStepValid = useMemo<boolean>(() => {
        // useWatch는 name에 배열을 전달하면 배열로 반환
        // 배열을 객체로 변환
        const stepValues = Object.fromEntries(
            STEP_FIELDS[currentStep].map((k, i) => [k, values?.[i]])
        ) as Partial<SignUpFormValues>;

        return stepSchema.isValidSync(stepValues, { abortEarly: true });
    }, [values, currentStep, stepSchema]);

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
