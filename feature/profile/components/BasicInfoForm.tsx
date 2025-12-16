/**
 * 기본 정보 입력 폼 컴포넌트
 * 프로필 이미지, 닉네임, 성별, 생년월일, 활동지역 입력
 */

import {
    Avatar,
    Chip,
    Input,
    RegionSelectModal,
    RegionTag,
} from "@/components/ui";
import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { SelectedRegion } from "@/constants/regions";
import { formatBirthDateDisplay, formatDate } from "@/util/date";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import {
    Alert,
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
    MAX_REGIONS,
    PROFILE_LABELS,
    PROFILE_PLACEHOLDERS,
} from "../const";

interface BasicInfoFormProps {
    // 프로필 이미지
    profileImage: string | null;
    onProfileImageChange: (uri: string | null) => void;

    // 닉네임
    nickname: string;
    onNicknameChange: (value: string) => void;

    // 성별
    gender: "male" | "female" | null;
    onGenderChange: (value: "male" | "female") => void;

    // 생년월일
    birthDate: string;
    onBirthDateChange: (value: string) => void;
    selectedDate: Date;
    onSelectedDateChange: (date: Date) => void;
    showDatePicker: boolean;
    onShowDatePickerChange: (show: boolean) => void;
    onDateChange: (event: any, date?: Date) => void;

    // 활동지역
    selectedRegions: SelectedRegion[];
    onSelectedRegionsChange: (regions: SelectedRegion[]) => void;
    showRegionModal: boolean;
    onShowRegionModalChange: (show: boolean) => void;
    onRegionApply: (regions: SelectedRegion[]) => void;

    // 기타
    loading?: boolean;
    maxRegions?: number; // 기본값: MAX_REGIONS
}

export function BasicInfoForm({
    profileImage,
    onProfileImageChange,
    nickname,
    onNicknameChange,
    gender,
    onGenderChange,
    birthDate,
    onBirthDateChange,
    selectedDate,
    onSelectedDateChange,
    showDatePicker,
    onShowDatePickerChange,
    onDateChange,
    selectedRegions,
    onSelectedRegionsChange,
    showRegionModal,
    onShowRegionModalChange,
    onRegionApply,
    loading = false,
    maxRegions = MAX_REGIONS,
}: BasicInfoFormProps) {
    const openDatePicker = () => {
        onShowDatePickerChange(true);
    };

    const pickImage = async () => {
        // 미디어 라이브러리 권한 요청
        const permissionResult =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert("권한 필요", "갤러리에 접근하려면 권한이 필요합니다.");
            return;
        }

        // 이미지 선택
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1], // 정사각형 비율
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            onProfileImageChange(result.assets[0].uri);
        }
    };

    const handleRegionRemove = (index: number) => {
        const newRegions = selectedRegions.filter((_, i) => i !== index);
        onSelectedRegionsChange(newRegions);
    };

    return (
        <>
            {/* 프로필 사진 섹션 */}
            <View style={styles.avatarSection}>
                <View style={styles.avatarWrapper}>
                    <Avatar
                        imageUri={profileImage || undefined}
                        size="large"
                        onAddPress={pickImage}
                        onEditPress={pickImage}
                    />
                </View>
            </View>

            {/* 입력 폼 */}
            <View style={styles.form}>
                {/* 닉네임 */}
                <View style={styles.inputWrapper}>
                    <View style={styles.labelRow}>
                        <Text style={styles.label}>
                            {PROFILE_LABELS.nickname}
                        </Text>
                        <Text style={styles.required}>*</Text>
                    </View>
                    <Input
                        placeholder={PROFILE_PLACEHOLDERS.nickname}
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
                                {PROFILE_LABELS.gender}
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
                                {PROFILE_LABELS.birthDate}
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
                                    placeholder={PROFILE_PLACEHOLDERS.birthDate}
                                    value={
                                        birthDate
                                            ? formatBirthDateDisplay(birthDate)
                                            : ""
                                    }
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
                                            onChange={onDateChange}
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
                                onChange={onDateChange}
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
                            {PROFILE_LABELS.activityRegion}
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
                                placeholder={PROFILE_PLACEHOLDERS.activityRegion.replace(
                                    "2",
                                    maxRegions.toString()
                                )}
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
                                    onRemove={() => handleRegionRemove(index)}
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
                onApply={onRegionApply}
                maxRegions={maxRegions}
            />
        </>
    );
}

const styles = StyleSheet.create({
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
