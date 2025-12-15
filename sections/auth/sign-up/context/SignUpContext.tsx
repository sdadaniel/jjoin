/**
 * 회원가입 폼 상태 관리 Context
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
import {
    MeetingAtmosphere,
    MeetingForm,
    MeetingFrequency,
} from "../SignUpStep2";
import { formatRegions, getRegionCodes } from "../utils";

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

interface SignUpContextValue {
    // 단계 관리
    currentStep: 1 | 2 | 3;
    setCurrentStep: (step: 1 | 2 | 3) => void;
    goToNextStep: () => void;
    goToPreviousStep: () => void;

    // 1단계 상태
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

    // 2단계 상태
    meetingForm: MeetingForm;
    setMeetingForm: (value: MeetingForm) => void;
    meetingFrequency: MeetingFrequency;
    setMeetingFrequency: (value: MeetingFrequency) => void;
    meetingAtmosphere: MeetingAtmosphere;
    setMeetingAtmosphere: (value: MeetingAtmosphere) => void;

    // 3단계 상태
    selectedInterests: string[];
    setSelectedInterests: (interests: string[]) => void;

    // 공통 상태
    loading: boolean;

    // 유틸 함수
    formatRegions: (regions: SelectedRegion[]) => string;
    handleDateChange: (event: any, date?: Date) => void;
    handleRegionApply: (regions: SelectedRegion[]) => void;
    isFormValid: boolean;
    handleSubmit: ({ uuid }: { uuid: string }) => Promise<void>;
}

const SignUpContext = createContext<SignUpContextValue | undefined>(undefined);

export function SignUpProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { setUser } = useUserStore();

    // 단계 관리
    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

    // 1단계 상태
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

    // 2단계 상태
    const [meetingForm, setMeetingForm] = useState<MeetingForm>(null);
    const [meetingFrequency, setMeetingFrequency] =
        useState<MeetingFrequency>(null);
    const [meetingAtmosphere, setMeetingAtmosphere] =
        useState<MeetingAtmosphere>(null);

    // 3단계 상태
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

    const [loading, setLoading] = useState(false);

    // 기존 생년월일이 있으면 해당 날짜로 초기화
    useEffect(() => {
        if (birthDate) {
            const dateParts = birthDate.split("-");
            if (dateParts.length === 3) {
                const year = parseInt(dateParts[0], 10);
                const month = parseInt(dateParts[1], 10) - 1;
                const day = parseInt(dateParts[2], 10);
                if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                    setSelectedDate(new Date(year, month, day));
                }
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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

    // 다음 단계로 이동
    const goToNextStep = () => {
        if (currentStep === 1) {
            // 1단계 유효성 검사
            if (
                !nickname.trim() ||
                !gender ||
                !birthDate.trim() ||
                selectedRegions.length === 0
            ) {
                Alert.alert("입력 오류", "필수 항목을 모두 입력해주세요.");
                return;
            }
            setCurrentStep(2);
        } else if (currentStep === 2) {
            // 2단계 유효성 검사
            if (!meetingForm || !meetingFrequency || !meetingAtmosphere) {
                Alert.alert("입력 오류", "모든 모임 유형을 선택해주세요.");
                return;
            }
            setCurrentStep(3);
        }
    };

    // 이전 단계로 이동
    const goToPreviousStep = () => {
        if (currentStep > 1) {
            setCurrentStep((prev) => (prev - 1) as 1 | 2);
        }
    };

    // 최종 제출
    const handleSubmit = async ({ uuid }: { uuid: string }) => {
        setLoading(true);
        try {
            // 선택된 지역의 code 배열 추출
            const regionCodes = getRegionCodes(selectedRegions);

            if (!profileImage) {
                Alert.alert("오류", "프로필 이미지를 선택해주세요.");
                return;
            }
            console.log({ profileImage });

            // 파일 경로에서 파일명 추출
            const originalFileName =
                profileImage.split("/").pop() || "image.jpg";
            // 파일명에서 확장자 분리
            const [nameWithoutExt, ext] = originalFileName.split(".");
            // 날짜 기반 랜덤 문자열 생성 (타임스탬프 + 랜덤 숫자)
            const timestamp = Date.now();
            const randomNum = Math.floor(Math.random() * 10000);
            const fileName = `${nameWithoutExt}_${timestamp}_${randomNum}.${
                ext || "jpg"
            }`;

            // profileImage를 파일로 읽어 Supabase Storage에 업로드
            const fetchRes = await fetch(profileImage);
            const contentType =
                fetchRes.headers.get("content-type") ||
                inferMimeType(profileImage);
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

            console.log({ uploadData });
            const file_url = uploadData.path;

            const insertData = {
                uuid,
                nickname: nickname.trim(),
                gender: gender,
                birth_date: birthDate.trim(),
                region_codes: regionCodes.length > 0 ? regionCodes : null,
                meeting_form: meetingForm,
                meeting_frequency: meetingFrequency,
                meeting_atmosphere: meetingAtmosphere,
                interests: selectedInterests,
                file_url: file_url,
            };

            // member 테이블에 데이터 삽입
            const { data, error } = await supabase
                .from("member")
                .insert(insertData)
                .select()
                .single();

            if (error) {
                throw error;
            }
            console.log({ data });

            // member 데이터를 User 타입으로 변환
            // data가 이미 member 테이블 구조이므로 그대로 사용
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

            // 회원가입 완료 후 메인 페이지로 이동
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
    };

    // 단계별 폼 유효성 검사
    const isFormValid =
        currentStep === 1
            ? nickname.trim() &&
              gender &&
              birthDate.trim() &&
              selectedRegions.length > 0
            : currentStep === 2
            ? meetingForm && meetingFrequency && meetingAtmosphere
            : selectedInterests.length > 0; // 3단계: 최소 1개 이상 선택

    const value: SignUpContextValue = {
        // 단계 관리
        currentStep,
        setCurrentStep,
        goToNextStep,
        goToPreviousStep,

        // 1단계 상태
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

        // 2단계 상태
        meetingForm,
        setMeetingForm,
        meetingFrequency,
        setMeetingFrequency,
        meetingAtmosphere,
        setMeetingAtmosphere,

        // 3단계 상태
        selectedInterests,
        setSelectedInterests,

        // 공통 상태
        loading,

        // 유틸 함수
        formatRegions,
        handleDateChange,
        handleRegionApply,
        // NOTE: Ensure isFormValid is always boolean (not null!) for context type
        isFormValid: Boolean(isFormValid),
        handleSubmit,
    };
    return (
        <SignUpContext.Provider value={value}>
            {children}
        </SignUpContext.Provider>
    );
}

export function useSignUp() {
    const context = useContext(SignUpContext);
    if (context === undefined) {
        throw new Error("useSignUp must be used within a SignUpProvider");
    }
    return context;
}
