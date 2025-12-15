import { Button, Spacer } from "@/components/ui";
import regionsGuData from "@/const/regions-gu.json";
import { Colors, Typography } from "@/constants/designTokens";
import { SelectedRegion } from "@/constants/regions";
import { SignUpStep1 } from "@/sections/auth/sign-up/SignUpStep1";
import {
    MeetingAtmosphere,
    MeetingForm,
    MeetingFrequency,
    SignUpStep2,
} from "@/sections/auth/sign-up/SignUpStep2";
import { SignUpStep3 } from "@/sections/auth/sign-up/SignUpStep3";
import { useUserStore } from "@/store";
import { supabase } from "@/util/supabase";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

interface RegionGuDistrict {
    code: string;
    district: string;
    fullName: string;
}

interface RegionGuData {
    city: string;
    districts: RegionGuDistrict[];
}

const SignUpScreen = () => {
    const router = useRouter();
    const { user } = useUserStore();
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

    // 기존 생년월일이 있으면 해당 날짜로 초기화 (컴포넌트 마운트 시에만 실행)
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

    useEffect(() => {
        // 현재 로그인된 사용자 정보가 없으면 로그인 페이지로 리다이렉트

        if (!user) {
            router.replace("/auth/login");
        }
    }, [user, router]);

    // 선택한 지역을 문자열로 변환 (예: "서울 강남구, 서울 강동구")
    const formatRegions = (regions: SelectedRegion[]): string => {
        return regions.map((r) => r.fullName).join(", ");
    };

    // 선택한 지역의 code 배열을 추출
    const getRegionCodes = (regions: SelectedRegion[]): string[] => {
        const codes: string[] = [];

        const data = regionsGuData as RegionGuData[];

        // regions-gu.json에서 regionName과 district로 매칭하여 code 찾기
        for (const region of regions) {
            for (const cityData of data) {
                // city 이름 매칭 (예: "서울" -> "서울특별시", "경기" -> "경기도")
                // regionName에서 "서울", "경기" 등을 추출하고 city에서 매칭
                const regionNameNormalized = region.regionName
                    .replace(/특별자치도|특별시|광역시|도/g, "")
                    .trim();
                const cityNameNormalized = cityData.city
                    .replace(/특별자치도|특별시|광역시|도/g, "")
                    .trim();

                if (regionNameNormalized === cityNameNormalized) {
                    // district 이름으로 정확히 매칭
                    const district = cityData.districts.find(
                        (d: RegionGuDistrict) => d.district === region.district
                    );
                    if (district) {
                        codes.push(district.code);
                        break;
                    }
                }
            }
        }

        console.log("Selected regions:", regions);
        console.log("Extracted codes:", codes);

        return codes;
    };

    // 지역 선택 모달 적용 핸들러
    const handleRegionApply = (regions: SelectedRegion[]) => {
        setSelectedRegions(regions);
    };

    const handleNext = async () => {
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
            // 2단계로 이동
            setCurrentStep(2);
        } else if (currentStep === 2) {
            // 2단계 유효성 검사
            if (!meetingForm || !meetingFrequency || !meetingAtmosphere) {
                Alert.alert("입력 오류", "모든 모임 유형을 선택해주세요.");
                return;
            }
            // 3단계로 이동
            setCurrentStep(3);
        } else if (currentStep === 3) {
            // 3단계: 최종 유저 등록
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
                    interests: selectedInterests, // 관심분야 배열
                    file_url:
                        "https://yt3.ggpht.com/ytc/AIdro_nKpBrT7zzqTfdlfUHzw60wMU5KqV-kBmiFjU9dvMI8ePo=s88-c-k-c0x00ffffff-no-rj",
                };

                // member 테이블에 데이터 삽입
                const { data, error } = await supabase
                    .from("member")
                    .insert(insertData)
                    .select()
                    .single();

                // // 회원가입 완료 후 메인 페이지로 이동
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
        }
    };
    x;

    // 날짜 포맷팅 함수 (YYYY-MM-DD)
    const formatDate = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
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

    if (!user) {
        return null;
    }

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* 헤더 */}
                <View style={styles.header}>
                    <Pressable
                        onPress={() => {
                            if (currentStep === 1) {
                                router.back();
                            } else {
                                setCurrentStep((prev) => (prev - 1) as 1 | 2);
                            }
                        }}
                        style={styles.backButton}
                    >
                        <MaterialIcons
                            name="arrow-back-ios"
                            size={24}
                            color={Colors.extra[700]}
                        />
                    </Pressable>
                    <Text style={styles.headerTitle}>
                        {currentStep === 1
                            ? "기본 정보"
                            : currentStep === 2
                            ? "모임유형"
                            : "추가 정보"}
                    </Text>
                    <View style={styles.headerSpacer} />
                </View>

                <View style={styles.content}>
                    {currentStep === 1 && (
                        <SignUpStep1
                            nickname={nickname}
                            gender={gender}
                            birthDate={birthDate}
                            selectedRegions={selectedRegions}
                            profileImage={profileImage}
                            showRegionModal={showRegionModal}
                            showDatePicker={showDatePicker}
                            selectedDate={selectedDate}
                            loading={loading}
                            onNicknameChange={setNickname}
                            onGenderChange={setGender}
                            onBirthDateChange={setBirthDate}
                            onSelectedRegionsChange={(regions) => {
                                setSelectedRegions(regions);
                            }}
                            onProfileImageChange={setProfileImage}
                            onShowRegionModalChange={setShowRegionModal}
                            onShowDatePickerChange={setShowDatePicker}
                            onSelectedDateChange={setSelectedDate}
                            formatDate={formatDate}
                            formatRegions={formatRegions}
                            handleDateChange={handleDateChange}
                            handleRegionApply={handleRegionApply}
                        />
                    )}
                    {currentStep === 2 && (
                        <SignUpStep2
                            meetingForm={meetingForm}
                            meetingFrequency={meetingFrequency}
                            meetingAtmosphere={meetingAtmosphere}
                            loading={loading}
                            onMeetingFormChange={setMeetingForm}
                            onMeetingFrequencyChange={setMeetingFrequency}
                            onMeetingAtmosphereChange={setMeetingAtmosphere}
                        />
                    )}
                    {currentStep === 3 && (
                        <SignUpStep3
                            selectedInterests={selectedInterests}
                            loading={loading}
                            onInterestsChange={setSelectedInterests}
                        />
                    )}
                </View>
                <Spacer size={30} />
            </ScrollView>

            {/* 하단 버튼 */}
            <View style={styles.bottomContainer}>
                <Button
                    title={currentStep === 3 ? "프로필 설정 완료" : "다음"}
                    onPress={handleNext}
                    variant="fill"
                    color={isFormValid ? "primary" : "extra"}
                    size="large"
                    disabled={!isFormValid || loading}
                    loading={loading}
                />
            </View>
        </View>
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
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: Platform.OS === "ios" ? 54 : 20,
        paddingBottom: 16,
        height: 54,
    },
    backButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        textAlign: "center",
    },
    headerSpacer: {
        width: 24,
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
});

export default SignUpScreen;
