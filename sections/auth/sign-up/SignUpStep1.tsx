/**
 * 회원가입 1단계 컴포넌트 - 기본 정보 입력
 */

import {
    Avatar,
    Chip,
    Input,
    ProgressIndicator,
    RegionSelectModal,
    RegionTag,
} from "@/components/ui";
import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { SelectedRegion } from "@/constants/regions";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import {
    DATE_PICKER_CONFIG,
    DATE_PICKER_TEXTS,
    GENDER_OPTIONS,
    STEP1_INSTRUCTION,
    STEP1_LABELS,
    STEP1_PLACEHOLDERS,
} from "./const";

export interface SignUpStep1Props {
    // 상태 값들
    nickname: string;
    gender: "male" | "female" | null;
    birthDate: string;
    selectedRegions: SelectedRegion[];
    profileImage: string | null;
    showRegionModal: boolean;
    showDatePicker: boolean;
    selectedDate: Date;
    loading: boolean;

    // 상태 변경 핸들러들
    onNicknameChange: (value: string) => void;
    onGenderChange: (value: "male" | "female") => void;
    onBirthDateChange: (value: string) => void;
    onSelectedRegionsChange: (regions: SelectedRegion[]) => void;
    onProfileImageChange: (value: string | null) => void;
    onShowRegionModalChange: (value: boolean) => void;
    onShowDatePickerChange: (value: boolean) => void;
    onSelectedDateChange: (date: Date) => void;

    // 유틸 함수들
    formatDate: (date: Date) => string;
    formatRegions: (regions: SelectedRegion[]) => string;
    handleDateChange: (event: any, date?: Date) => void;
    handleRegionApply: (regions: SelectedRegion[]) => void;
}

export function SignUpStep1({
    nickname,
    gender,
    birthDate,
    selectedRegions,
    profileImage,
    showRegionModal,
    showDatePicker,
    selectedDate,
    loading,
    onNicknameChange,
    onGenderChange,
    onBirthDateChange,
    onSelectedRegionsChange,
    onProfileImageChange,
    onShowRegionModalChange,
    onShowDatePickerChange,
    onSelectedDateChange,
    formatDate,
    formatRegions,
    handleDateChange,
    handleRegionApply,
}: SignUpStep1Props) {
    const openDatePicker = () => {
        onShowDatePickerChange(true);
    };

    return (
        <>
            {/* 진행 상태 표시 */}
            <ProgressIndicator totalSteps={3} currentStep={1} />

            {/* 안내 문구 */}
            <View style={styles.instructionContainer}>
                <Text style={styles.instructionText}>{STEP1_INSTRUCTION}</Text>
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
                        <Text style={styles.label}>
                            {STEP1_LABELS.nickname}
                        </Text>
                        <Text style={styles.required}>*</Text>
                    </View>
                    <Input
                        placeholder={STEP1_PLACEHOLDERS.nickname}
                        value={nickname}
                        onChangeText={onNicknameChange}
                        state={nickname ? "typed" : "placeholder"}
                        editable={!loading}
                    />
                </View>

                {/* 성별 / 생년월일 */}
                <View style={styles.rowContainer}>
                    {/* 성별 */}
                    <View style={styles.halfWidth}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>
                                {STEP1_LABELS.gender}
                            </Text>
                            <Text style={styles.required}>*</Text>
                        </View>
                        <View style={styles.genderContainer}>
                            {GENDER_OPTIONS.map((option) => (
                                <Chip
                                    key={option.value}
                                    label={option.label}
                                    selected={gender === option.value}
                                    variant="single"
                                    style="fill"
                                    onPress={() => onGenderChange(option.value)}
                                />
                            ))}
                        </View>
                    </View>

                    {/* 생년월일 */}
                    <View style={styles.halfWidth}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>
                                {STEP1_LABELS.birthDate}
                            </Text>
                            <Text style={styles.required}>*</Text>
                        </View>
                        <Pressable
                            style={styles.dateInputContainer}
                            onPress={openDatePicker}
                        >
                            <View
                                style={styles.inputWrapperInner}
                                pointerEvents="none"
                            >
                                <Input
                                    placeholder={STEP1_PLACEHOLDERS.birthDate}
                                    value={birthDate}
                                    onChangeText={onBirthDateChange}
                                    state={birthDate ? "typed" : "placeholder"}
                                    editable={false}
                                />
                                <View style={styles.iconWrapper}>
                                    <MaterialIcons
                                        name="calendar-month"
                                        size={24}
                                        color={Colors.extra[400]}
                                    />
                                </View>
                            </View>
                        </Pressable>
                        {showDatePicker && Platform.OS === "ios" && (
                            <Modal
                                visible={showDatePicker}
                                transparent={true}
                                animationType="slide"
                                onRequestClose={() =>
                                    onShowDatePickerChange(false)
                                }
                            >
                                <Pressable
                                    style={styles.modalOverlay}
                                    onPress={() =>
                                        onShowDatePickerChange(false)
                                    }
                                >
                                    <Pressable
                                        style={styles.modalContent}
                                        onPress={(e) => e.stopPropagation()}
                                    >
                                        <View style={styles.modalHeader}>
                                            <Pressable
                                                onPress={() =>
                                                    onShowDatePickerChange(
                                                        false
                                                    )
                                                }
                                            >
                                                <Text
                                                    style={styles.modalCancel}
                                                >
                                                    {DATE_PICKER_TEXTS.cancel}
                                                </Text>
                                            </Pressable>
                                            <Text style={styles.modalTitle}>
                                                {DATE_PICKER_TEXTS.title}
                                            </Text>
                                            <Pressable
                                                onPress={() => {
                                                    onBirthDateChange(
                                                        formatDate(selectedDate)
                                                    );
                                                    onShowDatePickerChange(
                                                        false
                                                    );
                                                }}
                                            >
                                                <Text
                                                    style={styles.modalConfirm}
                                                >
                                                    {DATE_PICKER_TEXTS.confirm}
                                                </Text>
                                            </Pressable>
                                        </View>
                                        <DateTimePicker
                                            value={selectedDate}
                                            mode="date"
                                            display="spinner"
                                            onChange={handleDateChange}
                                            maximumDate={
                                                DATE_PICKER_CONFIG.maximumDate
                                            }
                                            minimumDate={
                                                DATE_PICKER_CONFIG.minimumDate
                                            }
                                            locale={DATE_PICKER_CONFIG.locale}
                                        />
                                    </Pressable>
                                </Pressable>
                            </Modal>
                        )}
                        {showDatePicker && Platform.OS === "android" && (
                            <DateTimePicker
                                value={selectedDate}
                                mode="date"
                                display="default"
                                onChange={handleDateChange}
                                maximumDate={DATE_PICKER_CONFIG.maximumDate}
                                minimumDate={DATE_PICKER_CONFIG.minimumDate}
                            />
                        )}
                    </View>
                </View>

                {/* 활동지역 */}
                <View style={styles.inputWrapper}>
                    <View style={styles.labelRow}>
                        <Text style={styles.label}>
                            {STEP1_LABELS.activityRegion}
                        </Text>
                        <Text style={styles.required}>*</Text>
                    </View>
                    <Pressable
                        style={styles.regionInputContainer}
                        onPress={() => onShowRegionModalChange(true)}
                    >
                        <View
                            style={styles.inputWrapperInner}
                            pointerEvents="none"
                        >
                            <Input
                                placeholder={STEP1_PLACEHOLDERS.activityRegion}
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
                                        onSelectedRegionsChange(newRegions);
                                    }}
                                />
                            ))}
                        </View>
                    )}
                </View>
            </View>

            {/* 활동지역 선택 모달 */}
            <RegionSelectModal
                visible={showRegionModal}
                selectedRegions={selectedRegions}
                onClose={() => onShowRegionModalChange(false)}
                onApply={handleRegionApply}
            />
        </>
    );
}

const styles = StyleSheet.create({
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
    inputWrapperInner: {
        position: "relative",
        width: "100%",
    },
    iconWrapper: {
        position: "absolute",
        right: 16,
        top: "50%",
        transform: [{ translateY: -12 }],
        zIndex: 1,
        pointerEvents: "none",
    },
    selectedRegionTags: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 8,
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
