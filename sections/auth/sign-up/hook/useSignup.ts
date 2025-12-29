import { SignUpFormValues } from "@/sections/auth/sign-up/schemas/signUpSchema";
import { getRegionCodes } from "@/sections/auth/sign-up/utils";
import { memberService } from "@/service/member/memberService";
import { User } from "@/service/member/type";
import { useUserStore } from "@/store";
import { inferMimeType } from "@/util/file";
import { STORAGE_BUCKET_PROFILE_IMAGE } from "@/util/storage";
import { supabase } from "@/util/supabase";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";

const useSignup = (uuid: string) => {
    const router = useRouter();
    const { setUser } = useUserStore();
    const [loading, setLoading] = useState(false);

    const onSubmit = useCallback(
        async (data: SignUpFormValues) => {
            setLoading(true);
            try {
                const regionCodes = getRegionCodes(data.regions);

                if (!data.thumbnail_url) {
                    Alert.alert("오류", "프로필 이미지를 선택해주세요.");
                    return;
                }

                // 파일 경로에서 파일명 추출
                const originalFileName =
                    data.thumbnail_url.split("/").pop() || "image.jpg";
                const [nameWithoutExt, ext] = originalFileName.split(".");
                const timestamp = Date.now();
                const randomNum = Math.floor(Math.random() * 10000);
                const fileName = `${nameWithoutExt}_${timestamp}_${randomNum}.${
                    ext || "jpg"
                }`;

                // thumbnail_url을 파일로 읽어 Supabase Storage에 업로드
                const fetchRes = await fetch(data.thumbnail_url);
                const contentType =
                    fetchRes.headers.get("content-type") ||
                    inferMimeType(data.thumbnail_url);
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
                    region_code: regionCodes.length > 0 ? regionCodes : null,
                    category_id: data.categories,
                    file_url: file_url,
                    meeting_atmosphere: data.meetingAtmosphere,
                    meeting_form: data.meetingForm,
                    meeting_frequency: data.meetingFrequency,
                };
                console.log({ insertData });

                // memberService를 사용하여 회원가입 처리
                await memberService.insertMember(insertData);

                // 회원가입 성공 후 uuid로 member 데이터 조회
                const memberData = await memberService.getByUuid(uuid);

                // member_region_code와 member_category를 배열로 변환
                const region_codes =
                    memberData.member_region_code?.map(
                        (item: any) => item.region_code
                    ) || [];
                const interests =
                    memberData.member_category?.map((item: any) =>
                        item.category_id.toString()
                    ) || [];

                // member 데이터를 User 타입으로 변환
                const user: User = {
                    id: memberData.id,
                    uuid: memberData.uuid,
                    nickname: memberData.nickname,
                    gender: memberData.gender,
                    birth_date: memberData.birth_date,
                    introduction:
                        memberData.introduction === "NULL" ||
                        memberData.introduction === null
                            ? null
                            : memberData.introduction,
                    region_codes: region_codes,
                    interests: interests,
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

    return { onSubmit, loading };
};

export default useSignup;
