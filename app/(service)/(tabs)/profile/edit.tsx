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
import { memberService } from "@/service/member/memberService";
import { categoryIdType, regionCodeType, User } from "@/service/member/type";
import { useUserStore } from "@/store";
import {
    STORAGE_BUCKET_PROFILE_IMAGE,
    uploadProfileImage,
} from "@/util/storage";
import { supabase } from "@/util/supabase";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Alert, ScrollView, StyleSheet, View } from "react-native";

const FORM_FIELDS: (keyof ProfileEditFormValues)[] = [
    "nickname",
    "gender",
    "birth_date",
    "member_region_codes",
    "file_url",
    "member_category",
];

const EditProfileScreenContent = () => {
    const router = useRouter();
    const { user: currentUser, setUser } = useUserStore();
    const [loading, setLoading] = useState(false);

    // react-hook-form 설정
    const form = useForm<ProfileEditFormValues>({
        resolver: yupResolver(profileEditSchema) as any,
        defaultValues: async () => {
            if (!currentUser) {
                return {
                    nickname: "",
                    gender: "M",
                    birth_date: "",
                    member_region_codes: [],
                    file_url: "",
                    member_category: [],
                    introduction: "",
                };
            }

            const defaultValues: ProfileEditFormValues = {
                nickname: currentUser.nickname || "",
                gender: currentUser.gender || "M",
                birth_date: currentUser.birth_date || "",
                member_region_codes: currentUser.member_region_codes,
                file_url: currentUser.file_url || "",
                member_category: currentUser.member_category || [],
                introduction: currentUser.introduction || "",
            };

            // 프로필 이미지 URL 설정
            if (currentUser.file_url) {
                // 이미 절대 URL이면 그대로 사용, 아니면 Supabase URL로 변환
                if (
                    currentUser.file_url.startsWith("http://") ||
                    currentUser.file_url.startsWith("https://")
                ) {
                    defaultValues.file_url = currentUser.file_url;
                } else {
                    const { data } = supabase.storage
                        .from(STORAGE_BUCKET_PROFILE_IMAGE)
                        .getPublicUrl(currentUser.file_url);
                    defaultValues.file_url = data.publicUrl;
                }
            }

            return defaultValues;
        },
        mode: "onChange",
    });

    const {
        handleSubmit,
        formState: { errors },
    } = form;

    // 폼 필드 값 감시
    const values = useWatch({
        control: form.control,
        name: FORM_FIELDS,
    });

    // 폼 유효성 검사
    const isFormValid = useMemo(() => {
        // useWatch는 name에 배열을 전달하면 배열로 반환

        const formValues = Object.fromEntries(
            FORM_FIELDS.map((k, i) => [k, values?.[i]])
        ) as Partial<ProfileEditFormValues>;

        return profileEditSchema.isValidSync(formValues, { abortEarly: true });
    }, [values]);

    const onSubmit = useCallback(
        async (data: ProfileEditFormValues) => {
            if (!currentUser) {
                Alert.alert("오류", "사용자 정보를 불러올 수 없습니다.");
                return;
            }

            setLoading(true);
            try {
                // 선택된 지역의 code 배열 추출
                const regionCodes = data.member_region_codes.map(
                    (item: regionCodeType) => item.region_code
                );

                // 선택된 카테고리의 ID 배열 추출
                const categoryIds = data.member_category.map(
                    (item: categoryIdType) => item.categoryId
                );

                let file_url = currentUser.file_url;

                // 프로필 이미지가 변경된 경우 업로드
                if (data.file_url && data.file_url !== currentUser.file_url) {
                    // 로컬 파일인지 확인 (file:// 또는 http://localhost로 시작)
                    const isLocalFile =
                        data.file_url.startsWith("file://") ||
                        data.file_url.startsWith("http://localhost");

                    if (isLocalFile) {
                        file_url = await uploadProfileImage(
                            data.file_url,
                            currentUser.file_url
                        );
                    } else {
                        // 이미 업로드된 URL이면 그대로 사용
                        file_url = data.file_url;
                    }
                }

                // memberService.updateMember를 사용하여 업데이트
                const updateData = {
                    id: currentUser.id,
                    nickname: data.nickname.trim(),
                    gender: data.gender,
                    birth_date: data.birth_date.trim(),
                    region_code: regionCodes.length > 0 ? regionCodes : null,
                    category_id: categoryIds.length > 0 ? categoryIds : null,
                    file_url: file_url,
                    meeting_atmosphere: currentUser.meeting_atmosphere,
                    meeting_form: currentUser.meeting_form,
                    meeting_frequency: currentUser.meeting_frequency,
                    introduction: data.introduction.trim() || null,
                };

                await memberService.updateMember(updateData);
                // introduction은 별도로 업데이트 (updateMember에 introduction 필드가 없음)
                if (data.introduction !== currentUser.introduction) {
                    const { error: introError } = await supabase
                        .from("member")
                        .update({
                            introduction: data.introduction.trim() || null,
                        })
                        .eq("uuid", currentUser.uuid);

                    if (introError) {
                        throw introError;
                    }
                }

                // 업데이트된 member 데이터를 다시 가져오기
                const memberData = await memberService.getByUuid(
                    currentUser.uuid
                );

                // member 데이터를 User 타입으로 변환
                const user: User = {
                    id: memberData.id,
                    uuid: memberData.uuid,
                    nickname: memberData.nickname,
                    gender: memberData.gender,
                    birth_date: memberData.birth_date,
                    introduction: memberData.introduction,
                    member_region_codes:
                        memberData.member_region_code?.map((item: any) => ({
                            region_code: item.region_code,
                        })) || [],
                    member_category:
                        memberData.member_category?.map((item: any) => ({
                            categoryId: item.category_id,
                        })) || [],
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
