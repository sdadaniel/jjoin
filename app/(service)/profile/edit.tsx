/**
 * 프로필 편집 화면
 * react-hook-form과 FormProvider를 사용한 리팩토링 버전
 */

import { Header } from "@/components/layout";
import { Button, Spacer } from "@/components/ui";
import { Colors, Spacing } from "@/constants/designTokens";
import {
    InterestsForm,
    IntroductionForm,
    ProfileBasicInfoForm,
} from "@/feature/profile/components";
import {
    ProfileEditFormValues,
    profileEditSchema,
} from "@/feature/profile/schemas/profileEditSchema";
import {
    convertRegionCodesToSelectedRegions,
    getRegionCodes,
} from "@/feature/profile/utils";
import { User } from "@/service/member/type";
import { useUserStore } from "@/store";
import {
    STORAGE_BUCKET_PROFILE_IMAGE,
    uploadProfileImage,
} from "@/util/storage";
import { supabase } from "@/util/supabase";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Alert, ScrollView, StyleSheet, View } from "react-native";

const EditProfileScreenContent = () => {
    const router = useRouter();
    const { user: currentUser, setUser } = useUserStore();
    const [loading, setLoading] = useState(false);

    // react-hook-form 설정
    const form = useForm<ProfileEditFormValues>({
        resolver: yupResolver(profileEditSchema) as any,
        defaultValues: {
            nickname: "",
            gender: null,
            birthDate: "",
            selectedRegions: [],
            profileImage: null,
            selectedDate: new Date(2000, 0, 1),
            selectedInterests: [],
            introduction: "",
        },
        mode: "onChange",
    });

    const { handleSubmit, reset } = form;

    // 사용자 데이터로 폼 초기화
    useEffect(() => {
        if (currentUser) {
            const defaultValues: ProfileEditFormValues = {
                nickname: currentUser.nickname || "",
                gender: currentUser.gender || null,
                birthDate: currentUser.birth_date || "",
                selectedRegions: [],
                profileImage: null,
                selectedDate: new Date(2000, 0, 1),
                selectedInterests: currentUser.interests || [],
                introduction: currentUser.introduction || "",
            };

            // region_codes를 SelectedRegion 배열로 변환
            if (
                currentUser.region_codes &&
                currentUser.region_codes.length > 0
            ) {
                const regions = convertRegionCodesToSelectedRegions(
                    currentUser.region_codes
                );
                defaultValues.selectedRegions = regions;
            }

            // 프로필 이미지 URL 설정
            if (currentUser.file_url) {
                // 이미 절대 URL이면 그대로 사용, 아니면 Supabase URL로 변환
                if (
                    currentUser.file_url.startsWith("http://") ||
                    currentUser.file_url.startsWith("https://")
                ) {
                    defaultValues.profileImage = currentUser.file_url;
                } else {
                    const { data } = supabase.storage
                        .from(STORAGE_BUCKET_PROFILE_IMAGE)
                        .getPublicUrl(currentUser.file_url);
                    defaultValues.profileImage = data.publicUrl;
                }
            }

            // 생년월일이 있으면 Date 객체로 변환
            if (currentUser.birth_date) {
                const dateParts = currentUser.birth_date.split("-");
                if (dateParts.length === 3) {
                    const year = parseInt(dateParts[0], 10);
                    const month = parseInt(dateParts[1], 10) - 1;
                    const day = parseInt(dateParts[2], 10);
                    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                        defaultValues.selectedDate = new Date(year, month, day);
                    }
                }
            }

            reset(defaultValues);
        }
    }, [currentUser, reset]);

    // 폼 필드 값 감시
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
    const selectedInterests = useWatch({
        control: form.control,
        name: "selectedInterests",
    });

    // 폼 유효성 검사
    const isFormValid = useMemo(() => {
        return (
            nickname?.trim() &&
            gender !== null &&
            birthDate?.trim() &&
            selectedRegions?.length > 0 &&
            profileImage !== null &&
            selectedInterests?.length > 0
        );
    }, [
        nickname,
        gender,
        birthDate,
        selectedRegions,
        profileImage,
        selectedInterests,
    ]);

    const onSubmit = useCallback(
        async (data: ProfileEditFormValues) => {
            if (!currentUser) {
                Alert.alert("오류", "사용자 정보를 불러올 수 없습니다.");
                return;
            }

            setLoading(true);
            try {
                // 선택된 지역의 code 배열 추출
                const regionCodes = getRegionCodes(data.selectedRegions);

                let file_url = currentUser.file_url;

                // 프로필 이미지가 변경된 경우 업로드
                if (
                    data.profileImage &&
                    data.profileImage !== currentUser.file_url
                ) {
                    // 로컬 파일인지 확인 (file:// 또는 http://localhost로 시작)
                    const isLocalFile =
                        data.profileImage.startsWith("file://") ||
                        data.profileImage.startsWith("http://localhost");

                    if (isLocalFile) {
                        file_url = await uploadProfileImage(
                            data.profileImage,
                            currentUser.file_url
                        );
                    } else {
                        // 이미 업로드된 URL이면 그대로 사용
                        file_url = data.profileImage;
                    }
                }

                const updateData = {
                    nickname: data.nickname.trim(),
                    gender: data.gender,
                    birth_date: data.birthDate.trim(),
                    region_codes: regionCodes.length > 0 ? regionCodes : null,
                    interests: data.selectedInterests,
                    introduction: data.introduction.trim() || null,
                    file_url: file_url,
                };

                // member 테이블 업데이트
                const { data: memberData, error } = await supabase
                    .from("member")
                    .update(updateData)
                    .eq("uuid", currentUser.uuid)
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

                // userStore에 User 객체 저장
                setUser(user);

                // 프로필 수정 완료 후 뒤로 이동
                router.back();
            } catch (error: any) {
                console.error("프로필 수정 에러:", error);
                Alert.alert(
                    "오류",
                    error.message || "프로필 수정 중 문제가 발생했습니다."
                );
            } finally {
                setLoading(false);
            }
        },
        [currentUser, router, setUser]
    );

    return (
        <FormProvider {...form}>
            <View style={styles.container}>
                <Header title="프로필 편집" onBackPress={() => router.back()} />
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* 기본 정보 폼 */}
                    <ProfileBasicInfoForm />

                    <Spacer size={24} />

                    {/* 관심분야 폼 */}
                    <InterestsForm />

                    <Spacer size={24} />

                    {/* 자기소개 폼 */}
                    <IntroductionForm />

                    <Spacer size={100} />
                </ScrollView>

                {/* 하단 버튼 */}
                <View style={styles.bottomContainer}>
                    <Button
                        title="작성 완료"
                        onPress={handleSubmit(onSubmit)}
                        variant="fill"
                        color={isFormValid ? "primary" : "extra"}
                        size="large"
                        disabled={!isFormValid || loading}
                        loading={loading}
                    />
                </View>
            </View>
        </FormProvider>
    );
};

export default EditProfileScreenContent;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.lg,
        paddingTop: 24,
        paddingBottom: 100,
    },
    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.lg,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
});
