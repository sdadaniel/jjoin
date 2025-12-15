/**
 * 회원가입 폼 상태 관리 Context
 */

import { SelectedRegion } from "@/constants/regions";
import { useUserStore } from "@/store";
import { formatDate } from "@/util/date";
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
    handleSubmit: () => Promise<void>;
}

const SignUpContext = createContext<SignUpContextValue | undefined>(undefined);

export function SignUpProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { user } = useUserStore();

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
    const handleSubmit = async () => {
        if (!user?.uid) {
            Alert.alert("오류", "사용자 정보를 찾을 수 없습니다.");
            return;
        }

        setLoading(true);
        try {
            // 선택된 지역의 code 배열 추출
            const regionCodes = getRegionCodes(selectedRegions);

            const insertData = {
                user_id: user.uid,
                nickname: nickname.trim(),
                gender: gender,
                birth_date: birthDate.trim(),
                region_codes: regionCodes.length > 0 ? regionCodes : null,
                meeting_form: meetingForm,
                meeting_frequency: meetingFrequency,
                meeting_atmosphere: meetingAtmosphere,
                interests: selectedInterests,
                file_url:
                    "https://yt3.ggpht.com/ytc/AIdro_nKpBrT7zzqTfdlfUHzw60wMU5KqV-kBmiFjU9dvMI8ePo=s88-c-k-c0x00ffffff-no-rj",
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

            // 회원가입 완료 후 메인 페이지로 이동
            router.replace("/");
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
