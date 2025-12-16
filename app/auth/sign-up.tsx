/**
 * 회원가입 화면
 * react-hook-form과 FormProvider를 사용한 리팩토링 버전
 */

import { Header } from "@/components/layout";
import { Button, ProgressIndicator, Spacer } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { InstructionInfo } from "@/sections/auth/sign-up/InstructionInfo";
import { SignUpStep1 } from "@/sections/auth/sign-up/SignUpStep1";
import { SignUpStep2 } from "@/sections/auth/sign-up/SignUpStep2";
import { SignUpStep3 } from "@/sections/auth/sign-up/SignUpStep3";
import {
    SignUpFormValues,
    signUpSchema,
} from "@/sections/auth/sign-up/schemas/signUpSchema";
import { getRegionCodes } from "@/sections/auth/sign-up/utils";
import { User } from "@/service/member/type";
import { useUserStore } from "@/store";
import { inferMimeType } from "@/util/file";
import { STORAGE_BUCKET_PROFILE_IMAGE } from "@/util/storage";
import { supabase } from "@/util/supabase";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRoute } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

const SignUpScreenContent = () => {
    const router = useRouter();
    const route = useRoute();
    const { uuid } = route.params as { uuid: string };
    const { setUser } = useUserStore();

    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
    const [loading, setLoading] = useState(false);

    // react-hook-form 설정
    const form = useForm<SignUpFormValues>({
        resolver: yupResolver(signUpSchema) as any,
        defaultValues: {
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
        },
        mode: "onChange",
    });

    const {
        handleSubmit,
        trigger,
        formState: { errors },
    } = form;

    const currentStepErrors = useMemo(() => {
        const stepFields: Record<1 | 2 | 3, (keyof SignUpFormValues)[]> = {
            1: [
                "nickname",
                "gender",
                "birthDate",
                "selectedRegions",
                "profileImage",
            ],
            2: ["meetingForm", "meetingFrequency", "meetingAtmosphere"],
            3: ["selectedInterests"],
        };
        return stepFields[currentStep]
            .map((field) => errors[field]?.message as string | undefined)
            .filter(Boolean) as string[];
    }, [currentStep, errors]);

    // 단계별 필드 값 감시
    const nickname = useWatch({ control: form.control, name: "nickname" });
    const gender = useWatch({ control: form.control, name: "gender" });
    const birthDate = useWatch({ control: form.control, name: "birthDate" });
    const selectedRegions = useWatch({
        control: form.control,
        name: "selectedRegions",
    });
    const profileImage = useWatch({
        control: form.control,
        name: "profileImage",
    });
    const meetingForm = useWatch({
        control: form.control,
        name: "meetingForm",
    });
    const meetingFrequency = useWatch({
        control: form.control,
        name: "meetingFrequency",
    });
    const meetingAtmosphere = useWatch({
        control: form.control,
        name: "meetingAtmosphere",
    });
    const selectedInterests = useWatch({
        control: form.control,
        name: "selectedInterests",
    });

    // 단계별 유효성 검사
    const isStepValid = useMemo(() => {
        if (currentStep === 1) {
            return (
                nickname?.trim() &&
                gender !== null &&
                birthDate?.trim() &&
                selectedRegions?.length > 0 &&
                profileImage !== null
            );
        } else if (currentStep === 2) {
            return (
                meetingForm !== null &&
                meetingFrequency !== null &&
                meetingAtmosphere !== null
            );
        } else {
            return selectedInterests?.length > 0;
        }
    }, [
        currentStep,
        nickname,
        gender,
        birthDate,
        selectedRegions,
        profileImage,
        meetingForm,
        meetingFrequency,
        meetingAtmosphere,
        selectedInterests,
    ]);

    const goToNextStep = useCallback(async () => {
        let fieldsToValidate: (keyof SignUpFormValues)[] = [];

        if (currentStep === 1) {
            fieldsToValidate = [
                "nickname",
                "gender",
                "birthDate",
                "selectedRegions",
                "profileImage",
            ];
        } else if (currentStep === 2) {
            fieldsToValidate = [
                "meetingForm",
                "meetingFrequency",
                "meetingAtmosphere",
            ];
        } else {
            fieldsToValidate = ["selectedInterests"];
        }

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

    const onSubmit = useCallback(
        async (data: SignUpFormValues) => {
            setLoading(true);
            try {
                const regionCodes = getRegionCodes(data.selectedRegions);

                if (!data.profileImage) {
                    Alert.alert("오류", "프로필 이미지를 선택해주세요.");
                    return;
                }

                // 파일 경로에서 파일명 추출
                const originalFileName =
                    data.profileImage.split("/").pop() || "image.jpg";
                const [nameWithoutExt, ext] = originalFileName.split(".");
                const timestamp = Date.now();
                const randomNum = Math.floor(Math.random() * 10000);
                const fileName = `${nameWithoutExt}_${timestamp}_${randomNum}.${
                    ext || "jpg"
                }`;

                // profileImage를 파일로 읽어 Supabase Storage에 업로드
                const fetchRes = await fetch(data.profileImage);
                const contentType =
                    fetchRes.headers.get("content-type") ||
                    inferMimeType(data.profileImage);
                const arrayBuffer = await fetchRes.arrayBuffer();

                const { data: uploadData, error: uploadError } =
                    await supabase.storage
                        .from(STORAGE_BUCKET_PROFILE_IMAGE)
                        .upload(fileName, arrayBuffer, {
                            contentType,
                        });
                if (uploadError) {
                    throw uploadError;
                }

                const file_url = uploadData.path;

                const insertData = {
                    uuid,
                    nickname: data.nickname.trim(),
                    gender: data.gender,
                    birth_date: data.birthDate.trim(),
                    region_codes: regionCodes.length > 0 ? regionCodes : null,
                    meeting_form: data.meetingForm,
                    meeting_frequency: data.meetingFrequency,
                    meeting_atmosphere: data.meetingAtmosphere,
                    interests: data.selectedInterests,
                    file_url: file_url,
                };

                // member 테이블에 데이터 삽입
                const { data: memberData, error } = await supabase
                    .from("member")
                    .insert(insertData)
                    .select()
                    .single();

                if (error) {
                    throw error;
                }

                // member 데이터를 User 타입으로 변환
                const user: User = {
                    id: memberData.id,
                    uuid: memberData.uuid,
                    nickname: memberData.nickname,
                    gender: memberData.gender,
                    birth_date: memberData.birth_date,
                    introduction:
                        memberData.introduction === "NULL"
                            ? null
                            : memberData.introduction,
                    region_codes: memberData.region_codes || [],
                    interests: memberData.interests || [],
                    file_url: memberData.file_url,
                    created_at: memberData.created_at,
                    meeting_atmosphere: memberData.meeting_atmosphere,
                    meeting_form: memberData.meeting_form,
                    meeting_frequency: memberData.meeting_frequency,
                };

                setUser(user);
                router.replace("/home");
            } catch (error: any) {
                console.error("회원가입 에러:", error);
                Alert.alert(
                    "오류",
                    error.message || "회원가입 중 문제가 발생했습니다."
                );
            } finally {
                setLoading(false);
            }
        },
        [router, setUser, uuid]
    );

    const handleNext = useCallback(async () => {
        if (currentStep === 3) {
            handleSubmit(onSubmit)();
        } else {
            await goToNextStep();
        }
    }, [currentStep, handleSubmit, onSubmit, goToNextStep]);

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
        <FormProvider {...form}>
            <View style={styles.container}>
                <Header title={title} onBackPress={onBackPress} />
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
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
                    {currentStepErrors.length > 0 && (
                        <View style={styles.errorList}>
                            {currentStepErrors.map((err, idx) => (
                                <Text key={idx} style={styles.errorText}>
                                    • {err}
                                </Text>
                            ))}
                        </View>
                    )}
                    <Button
                        title={currentStep === 3 ? "프로필 설정 완료" : "다음"}
                        onPress={handleNext}
                        variant="fill"
                        color={isStepValid ? "primary" : "extra"}
                        size="large"
                        disabled={!isStepValid || loading}
                        loading={loading}
                    />
                </View>
            </View>
        </FormProvider>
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
    errorList: {
        marginBottom: 8,
        gap: 4,
    },
    errorText: {
        ...Typography.caption,
        color: Colors.error,
    },
});

export default SignUpScreenContent;
