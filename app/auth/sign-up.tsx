import {
    Avatar,
    Button,
    Chip,
    Input,
    RegionSelectModal,
    RegionTag,
    Spacer,
} from "@/components/ui";
import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { SelectedRegion } from "@/constants/regions";
import { useUserStore } from "@/store";
import { supabase } from "@/util/supabase";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const SignUpScreen = () => {
    const router = useRouter();
    const { user } = useUserStore();
    const [nickname, setNickname] = useState("");
    const [gender, setGender] = useState<"male" | "female" | null>(null);
    const [birthDate, setBirthDate] = useState("");
    const [activityRegion, setActivityRegion] = useState("");
    const [selectedRegions, setSelectedRegions] = useState<SelectedRegion[]>(
        []
    );
    const [showRegionModal, setShowRegionModal] = useState(false);
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date>(
        new Date(2000, 0, 1)
    );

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

    // 지역 선택 모달 적용 핸들러
    const handleRegionApply = (regions: SelectedRegion[]) => {
        setSelectedRegions(regions);
        setActivityRegion(formatRegions(regions));
    };

    const handleNext = async () => {
        if (
            !nickname.trim() ||
            !gender ||
            !birthDate.trim() ||
            selectedRegions.length === 0
        ) {
            Alert.alert("입력 오류", "필수 항목을 모두 입력해주세요.");
            return;
        }

        if (!user?.uid) {
            Alert.alert("오류", "사용자 정보를 찾을 수 없습니다.");
            return;
        }

        setLoading(true);
        try {
            // member 테이블에 데이터 삽입
            const { data, error } = await supabase
                .from("member")
                .insert({
                    user_id: user.uid,
                    nickname: nickname.trim(),
                    gender: gender,
                    birth_date: birthDate.trim(),
                    activity_region: activityRegion.trim() || null,
                    is_completed: false, // 아직 완료되지 않음
                })
                .select()
                .single();

            if (error) {
                console.error("회원가입 에러:", error);
                Alert.alert("오류", "회원가입 중 문제가 발생했습니다.");
                return;
            }

            console.log("기본 정보 저장 성공:", data);
            // 다음 단계로 이동 (추가 정보 입력 페이지 등)
            // router.push("/auth/sign-up/additional");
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

    const openDatePicker = () => {
        setShowDatePicker(true);
    };

    const isFormValid =
        nickname.trim() &&
        gender &&
        birthDate.trim() &&
        selectedRegions.length > 0;

    if (!user) {
        return null;
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* 헤더 */}
                <View style={styles.header}>
                    <Pressable
                        onPress={() => router.back()}
                        style={styles.backButton}
                    >
                        <MaterialIcons
                            name="arrow-back-ios"
                            size={24}
                            color={Colors.extra[700]}
                        />
                    </Pressable>
                    <Text style={styles.headerTitle}>기본 정보</Text>
                    <View style={styles.headerSpacer} />
                </View>

                <View style={styles.content}>
                    {/* 진행 상태 표시 */}
                    <View style={styles.progressContainer}>
                        <View
                            style={[
                                styles.progressDot,
                                styles.progressDotActive,
                            ]}
                        />
                        <View style={styles.progressDot} />
                        <View style={styles.progressDot} />
                    </View>

                    {/* 안내 문구 */}
                    <View style={styles.instructionContainer}>
                        <Text style={styles.instructionText}>
                            쪼인 시작을 위해서는{"\n"}프로필을 완성해야해요
                        </Text>
                    </View>

                    {/* 프로필 사진 섹션 */}
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarWrapper}>
                            <Avatar
                                imageUri={profileImage || undefined}
                                size="large"
                                onAddPress={() => {
                                    console.log("사진 추가");
                                }}
                                onEditPress={() => {
                                    console.log("사진 편집");
                                }}
                            />
                        </View>
                    </View>

                    {/* 입력 폼 */}
                    <View style={styles.form}>
                        {/* 닉네임 */}
                        <View style={styles.inputWrapper}>
                            <View style={styles.labelRow}>
                                <Text style={styles.label}>닉네임</Text>
                                <Text style={styles.required}>*</Text>
                            </View>
                            <Input
                                placeholder="닉네임을 설정해주세요"
                                value={nickname}
                                onChangeText={setNickname}
                                state={nickname ? "typed" : "placeholder"}
                                editable={!loading}
                            />
                        </View>

                        {/* 성별 / 생년월일 */}
                        <View style={styles.rowContainer}>
                            {/* 성별 */}
                            <View style={styles.halfWidth}>
                                <View style={styles.labelRow}>
                                    <Text style={styles.label}>성별</Text>
                                    <Text style={styles.required}>*</Text>
                                </View>
                                <View style={styles.genderContainer}>
                                    <Chip
                                        label="남"
                                        selected={gender === "male"}
                                        variant="single"
                                        style="fill"
                                        onPress={() => setGender("male")}
                                    />
                                    <Chip
                                        label="여"
                                        selected={gender === "female"}
                                        variant="single"
                                        style="fill"
                                        onPress={() => setGender("female")}
                                    />
                                </View>
                            </View>

                            {/* 생년월일 */}
                            <View style={styles.halfWidth}>
                                <View style={styles.labelRow}>
                                    <Text style={styles.label}>생년월일</Text>
                                    <Text style={styles.required}>*</Text>
                                </View>
                                <Pressable
                                    style={styles.dateInputContainer}
                                    onPress={openDatePicker}
                                >
                                    <Input
                                        placeholder="생년월일"
                                        value={birthDate}
                                        onChangeText={setBirthDate}
                                        state={
                                            birthDate ? "typed" : "placeholder"
                                        }
                                        editable={false}
                                    />
                                    <View style={styles.iconWrapper}>
                                        <MaterialIcons
                                            name="calendar-month"
                                            size={24}
                                            color={Colors.extra[400]}
                                        />
                                    </View>
                                </Pressable>
                                {showDatePicker && Platform.OS === "ios" && (
                                    <Modal
                                        visible={showDatePicker}
                                        transparent={true}
                                        animationType="slide"
                                        onRequestClose={() =>
                                            setShowDatePicker(false)
                                        }
                                    >
                                        <Pressable
                                            style={styles.modalOverlay}
                                            onPress={() =>
                                                setShowDatePicker(false)
                                            }
                                        >
                                            <Pressable
                                                style={styles.modalContent}
                                                onPress={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                <View
                                                    style={styles.modalHeader}
                                                >
                                                    <Pressable
                                                        onPress={() =>
                                                            setShowDatePicker(
                                                                false
                                                            )
                                                        }
                                                    >
                                                        <Text
                                                            style={
                                                                styles.modalCancel
                                                            }
                                                        >
                                                            취소
                                                        </Text>
                                                    </Pressable>
                                                    <Text
                                                        style={
                                                            styles.modalTitle
                                                        }
                                                    >
                                                        생년월일 선택
                                                    </Text>
                                                    <Pressable
                                                        onPress={() => {
                                                            setBirthDate(
                                                                formatDate(
                                                                    selectedDate
                                                                )
                                                            );
                                                            setShowDatePicker(
                                                                false
                                                            );
                                                        }}
                                                    >
                                                        <Text
                                                            style={
                                                                styles.modalConfirm
                                                            }
                                                        >
                                                            확인
                                                        </Text>
                                                    </Pressable>
                                                </View>
                                                <DateTimePicker
                                                    value={selectedDate}
                                                    mode="date"
                                                    display="spinner"
                                                    onChange={handleDateChange}
                                                    maximumDate={new Date()}
                                                    minimumDate={
                                                        new Date(1900, 0, 1)
                                                    }
                                                    locale="ko-KR"
                                                />
                                            </Pressable>
                                        </Pressable>
                                    </Modal>
                                )}
                                {showDatePicker &&
                                    Platform.OS === "android" && (
                                        <DateTimePicker
                                            value={selectedDate}
                                            mode="date"
                                            display="default"
                                            onChange={handleDateChange}
                                            maximumDate={new Date()}
                                            minimumDate={new Date(1900, 0, 1)}
                                        />
                                    )}
                            </View>
                        </View>

                        {/* 활동지역 */}
                        <View style={styles.inputWrapper}>
                            <View style={styles.labelRow}>
                                <Text style={styles.label}>활동지역</Text>
                                <Text style={styles.required}>*</Text>
                            </View>
                            <Pressable
                                style={styles.regionInputContainer}
                                onPress={() => setShowRegionModal(true)}
                            >
                                <Input
                                    placeholder="최대 3개까지 선택할 수 있어요"
                                    value=""
                                    onChangeText={() => {}}
                                    state="placeholder"
                                    editable={false}
                                />
                                <View style={styles.iconWrapper}>
                                    <MaterialIcons
                                        name="search"
                                        size={24}
                                        color={Colors.extra[400]}
                                    />
                                </View>
                            </Pressable>
                            {/* 선택된 지역 태그 */}
                            {selectedRegions.length > 0 && (
                                <View style={styles.selectedRegionTags}>
                                    {selectedRegions.map((region, index) => (
                                        <RegionTag
                                            key={index}
                                            label={region.fullName}
                                            onRemove={() => {
                                                // 태그 X 버튼 클릭 시 해당 지역 제거
                                                const newRegions =
                                                    selectedRegions.filter(
                                                        (_, i) => i !== index
                                                    );
                                                setSelectedRegions(newRegions);
                                                setActivityRegion(
                                                    formatRegions(newRegions)
                                                );
                                            }}
                                        />
                                    ))}
                                </View>
                            )}
                        </View>
                    </View>
                </View>
                <Spacer size={30} />
            </ScrollView>

            {/* 하단 버튼 */}
            <View style={styles.bottomContainer}>
                <Button
                    title="다음"
                    onPress={handleNext}
                    variant="fill"
                    color={isFormValid ? "primary" : "extra"}
                    size="large"
                    disabled={!isFormValid || loading}
                    loading={loading}
                />
            </View>

            {/* 활동지역 선택 모달 */}
            <RegionSelectModal
                visible={showRegionModal}
                selectedRegions={selectedRegions}
                onClose={() => setShowRegionModal(false)}
                onApply={handleRegionApply}
            />
        </KeyboardAvoidingView>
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
    progressContainer: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 16,
    },
    progressDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.extra[300],
    },
    progressDotActive: {
        backgroundColor: Colors.primary[300],
    },
    instructionContainer: {
        marginBottom: 56,
    },
    instructionText: {
        ...Typography.h2,
        color: Colors.extra[700],
    },
    avatarSection: {
        alignItems: "center",
        marginBottom: 32,
    },
    photoButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: Colors.extra[700],
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: BorderRadius.md,
        marginBottom: 8,
    },
    photoButtonText: {
        ...Typography.bodyMedium,
        color: Colors.white,
    },
    avatarWrapper: {
        marginTop: 8,
    },
    form: {
        gap: 24,
    },
    inputWrapper: {
        gap: 8,
    },
    labelRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    label: {
        ...Typography.bodyMedium,
        color: Colors.extra[700],
    },
    required: {
        ...Typography.bodyMedium,
        color: Colors.error,
    },
    rowContainer: {
        flexDirection: "row",
        gap: 12,
    },
    halfWidth: {
        flex: 1,
        gap: 8,
    },
    genderContainer: {
        flexDirection: "row",
        gap: 6,
        backgroundColor: Colors.extra[100],
        padding: 6,
        borderRadius: BorderRadius.md,
    },
    dateInputContainer: {
        position: "relative",
    },
    regionInputContainer: {
        position: "relative",
    },
    iconWrapper: {
        position: "absolute",
        right: 16,
        top: "50%",
        transform: [{ translateY: -12 }],
        zIndex: 1,
    },
    selectedRegionTags: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 8,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: Colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: Platform.OS === "ios" ? 40 : 20,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.extra[200],
    },
    modalCancel: {
        ...Typography.bodyLarge,
        color: Colors.extra[400],
    },
    modalTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
    },
    modalConfirm: {
        ...Typography.bodyLarge,
        color: Colors.primary[300],
        fontWeight: "600",
    },
});

export default SignUpScreen;
