/**
 * 프로필 수정 폼 상태 관리 Context
 */

import { SelectedRegion } from "@/constants/regions";
import { User } from "@/service/member/type";
import { useUserStore } from "@/store";
import { formatDate } from "@/util/date";
import { STORAGE_BUCKET_PROFILE_IMAGE } from "@/util/storage";
import { supabase } from "@/util/supabase";
import { useRouter } from "expo-router";
import { createContext, useContext, useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import { convertRegionCodesToSelectedRegions, getRegionCodes } from "../utils";

const inferMimeType = (uri: string) => {
    const ext = uri.split(".").pop()?.toLowerCase();
    switch (ext) {
        case "jpg":
        case "jpeg":
            return "image/jpeg";
        case "png":
            return "image/png";
        case "heic":
        case "heif":
            return "image/heic";
        case "webp":
            return "image/webp";
        default:
            return "application/octet-stream";
    }
};

interface ProfileEditContextValue {
    // 기본 정보 상태
    nickname: string;
    setNickname: (value: string) => void;
    gender: "male" | "female" | null;
    setGender: (value: "male" | "female") => void;
    birthDate: string;
    setBirthDate: (value: string) => void;
    selectedRegions: SelectedRegion[];
    setSelectedRegions: (regions: SelectedRegion[]) => void;
    showRegionModal: boolean;
    setShowRegionModal: (value: boolean) => void;
    profileImage: string | null;
    setProfileImage: (value: string | null) => void;
    showDatePicker: boolean;
    setShowDatePicker: (value: boolean) => void;
    selectedDate: Date;
    setSelectedDate: (date: Date) => void;

    // 관심분야 상태
    selectedInterests: string[];
    setSelectedInterests: (interests: string[]) => void;

    // 자기소개 상태
    introduction: string;
    setIntroduction: (value: string) => void;

    // 공통 상태
    loading: boolean;
    user: User | null;

    // 유틸 함수
    handleDateChange: (event: any, date?: Date) => void;
    handleRegionApply: (regions: SelectedRegion[]) => void;
    isFormValid: boolean;
    handleSubmit: () => Promise<void>;
}

const ProfileEditContext = createContext<ProfileEditContextValue | undefined>(
    undefined
);

export function ProfileEditProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { user: currentUser, setUser } = useUserStore();

    // 기본 정보 상태
    const [nickname, setNickname] = useState("");
    const [gender, setGender] = useState<"male" | "female" | null>(null);
    const [birthDate, setBirthDate] = useState("");
    const [selectedRegions, setSelectedRegions] = useState<SelectedRegion[]>(
        []
    );
    const [showRegionModal, setShowRegionModal] = useState(false);
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date>(
        new Date(2000, 0, 1)
    );

    // 관심분야 상태
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

    // 자기소개 상태
    const [introduction, setIntroduction] = useState("");

    const [loading, setLoading] = useState(false);

    // 사용자 데이터로 폼 초기화
    useEffect(() => {
        if (currentUser) {
            setNickname(currentUser.nickname || "");
            setGender(currentUser.gender || null);
            setBirthDate(currentUser.birth_date || "");

            // region_codes를 SelectedRegion 배열로 변환
            if (
                currentUser.region_codes &&
                currentUser.region_codes.length > 0
            ) {
                const regions = convertRegionCodesToSelectedRegions(
                    currentUser.region_codes
                );
                setSelectedRegions(regions);
            }

            setSelectedInterests(currentUser.interests || []);
            setIntroduction(currentUser.introduction || "");

            // 프로필 이미지 URL 설정
            if (currentUser.file_url) {
                // 이미 절대 URL이면 그대로 사용, 아니면 Supabase URL로 변환
                if (
                    currentUser.file_url.startsWith("http://") ||
                    currentUser.file_url.startsWith("https://")
                ) {
                    setProfileImage(currentUser.file_url);
                } else {
                    const { data } = supabase.storage
                        .from(STORAGE_BUCKET_PROFILE_IMAGE)
                        .getPublicUrl(currentUser.file_url);
                    setProfileImage(data.publicUrl);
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
                        setSelectedDate(new Date(year, month, day));
                    }
                }
            }
        }
    }, [currentUser]);

    // 지역 선택 모달 적용 핸들러
    const handleRegionApply = (regions: SelectedRegion[]) => {
        setSelectedRegions(regions);
    };

    // 날짜 선택 핸들러
    const handleDateChange = (event: any, date?: Date) => {
        if (Platform.OS === "android") {
            setShowDatePicker(false);
            if (event.type === "set" && date) {
                setSelectedDate(date);
                setBirthDate(formatDate(date));
            }
        } else {
            // iOS에서는 실시간으로 업데이트
            if (date) {
                setSelectedDate(date);
            }
        }
    };

    // 프로필 업데이트 제출
    const handleSubmit = async () => {
        if (!currentUser) {
            Alert.alert("오류", "사용자 정보를 불러올 수 없습니다.");
            return;
        }

        setLoading(true);
        try {
            // 필수 항목 유효성 검사
            if (
                !nickname.trim() ||
                !gender ||
                !birthDate.trim() ||
                selectedRegions.length === 0 ||
                selectedInterests.length === 0
            ) {
                Alert.alert("입력 오류", "필수 항목을 모두 입력해주세요.");
                setLoading(false);
                return;
            }

            // 선택된 지역의 code 배열 추출
            const regionCodes = getRegionCodes(selectedRegions);

            let file_url = currentUser.file_url;
            const oldFileUrl = currentUser.file_url; // 기존 이미지 경로 저장

            // 프로필 이미지가 변경된 경우 업로드
            if (profileImage && profileImage !== currentUser.file_url) {
                // 로컬 파일인 경우 (file:// 또는 http://localhost로 시작)
                if (
                    profileImage.startsWith("file://") ||
                    profileImage.startsWith("http://localhost")
                ) {
                    // profileImage를 파일로 읽어 Supabase Storage에 업로드
                    const fetchRes = await fetch(profileImage);
                    const contentType =
                        fetchRes.headers.get("content-type") ||
                        inferMimeType(profileImage);
                    const arrayBuffer = await fetchRes.arrayBuffer();

                    // 항상 새로운 파일명 생성 (캐싱 문제 방지)
                    const originalFileName =
                        profileImage.split("/").pop() || "image.jpg";
                    const [nameWithoutExt, ext] = originalFileName.split(".");
                    const timestamp = Date.now();
                    const randomNum = Math.floor(Math.random() * 10000);
                    const fileName = `${nameWithoutExt}_${timestamp}_${randomNum}.${
                        ext || "jpg"
                    }`;

                    const { data: uploadData, error: uploadError } =
                        await supabase.storage
                            .from(STORAGE_BUCKET_PROFILE_IMAGE)
                            .upload(fileName, arrayBuffer, {
                                contentType,
                            });
                    if (uploadError) {
                        throw uploadError;
                    }

                    file_url = uploadData.path;

                    // 기존 이미지가 Supabase Storage에 있는 경우 삭제
                    if (
                        oldFileUrl &&
                        !oldFileUrl.startsWith("http://") &&
                        !oldFileUrl.startsWith("https://")
                    ) {
                        // 기존 이미지가 Storage 경로인 경우에만 삭제
                        const { error: deleteError } = await supabase.storage
                            .from(STORAGE_BUCKET_PROFILE_IMAGE)
                            .remove([oldFileUrl]);

                        // 삭제 에러는 로그만 남기고 계속 진행 (이미 새 이미지 업로드 성공)
                        if (deleteError) {
                            console.warn(
                                "기존 이미지 삭제 실패:",
                                deleteError.message
                            );
                        }
                    }
                } else if (
                    profileImage.startsWith("http://") ||
                    profileImage.startsWith("https://")
                ) {
                    // 이미 Supabase URL인 경우 경로만 추출
                    // URL에서 경로 부분만 추출하는 로직 필요
                    // 일단 그대로 사용
                    file_url = profileImage;
                }
            }

            const updateData = {
                nickname: nickname.trim(),
                gender: gender,
                birth_date: birthDate.trim(),
                region_codes: regionCodes.length > 0 ? regionCodes : null,
                interests: selectedInterests,
                introduction: introduction.trim() || null,
                file_url: file_url,
            };

            // member 테이블 업데이트
            const { data, error } = await supabase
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
                id: data.id,
                uuid: data.uuid,
                nickname: data.nickname,
                gender: data.gender,
                birth_date: data.birth_date,
                introduction:
                    data.introduction === "NULL" ? null : data.introduction,
                region_codes: data.region_codes || [],
                interests: data.interests || [],
                file_url: data.file_url,
                created_at: data.created_at,
                meeting_atmosphere: data.meeting_atmosphere,
                meeting_form: data.meeting_form,
                meeting_frequency: data.meeting_frequency,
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
    };

    // 폼 유효성 검사
    const isFormValid =
        nickname.trim() &&
        gender &&
        birthDate.trim() &&
        selectedRegions.length > 0 &&
        selectedInterests.length > 0;

    const value: ProfileEditContextValue = {
        // 기본 정보 상태
        nickname,
        setNickname,
        gender,
        setGender,
        birthDate,
        setBirthDate,
        selectedRegions,
        setSelectedRegions,
        showRegionModal,
        setShowRegionModal,
        profileImage,
        setProfileImage,
        showDatePicker,
        setShowDatePicker,
        selectedDate,
        setSelectedDate,

        // 관심분야 상태
        selectedInterests,
        setSelectedInterests,

        // 자기소개 상태
        introduction,
        setIntroduction,

        // 공통 상태
        loading,
        user: currentUser,

        // 유틸 함수
        handleDateChange,
        handleRegionApply,
        isFormValid: Boolean(isFormValid),
        handleSubmit,
    };

    return (
        <ProfileEditContext.Provider value={value}>
            {children}
        </ProfileEditContext.Provider>
    );
}

export function useProfileEdit() {
    const context = useContext(ProfileEditContext);
    if (context === undefined) {
        throw new Error(
            "useProfileEdit must be used within a ProfileEditProvider"
        );
    }
    return context;
}
