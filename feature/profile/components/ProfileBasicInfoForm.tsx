/**
 * 프로필 편집 기본 정보 입력 컴포넌트
 * react-hook-form Controller를 사용한 구현
 */

import { Avatar, Input, RegionSelectModal, Tag } from "@/components/ui";
import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { SelectedRegion } from "@/constants/regions";
import { MAX_REGIONS } from "@/feature/profile/const";
import {
    convertRegionCodesToSelectedRegions,
    getRegionCodes,
} from "@/feature/profile/utils";
import { BirthDateInput } from "@/sections/auth/sign-up/BirthDateInput";
import {
    DATE_PICKER_CONFIG,
    DATE_PICKER_TEXTS,
    GENDER_OPTIONS,
    STEP1_LABELS,
    STEP1_PLACEHOLDERS,
} from "@/sections/auth/sign-up/const";
import { GenderChip } from "@/sections/auth/sign-up/GenderChip";
import { regionCodeType } from "@/service/member/type";
import { formatDate } from "@/util/date";
import { simplifyCityName } from "@/util/regions";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { useMemo, useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import {
    Alert,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { ProfileEditFormValues } from "../schemas/profileEditSchema";

export function ProfileBasicInfoForm() {
    const { control, setValue } = useFormContext<ProfileEditFormValues>();

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showRegionModal, setShowRegionModal] = useState(false);
    const [tempDate, setTempDate] = useState<Date | null>(null); // iOS DatePicker용 임시 날짜

    const birth_date = useWatch({ control, name: "birth_date" });
    const member_region_codes = useWatch({
        control,
        name: "member_region_codes",
    });

    // member_region_codes를 SelectedRegion[]로 변환
    const selectedRegions = useMemo(() => {
        if (!member_region_codes || member_region_codes.length === 0) {
            return [];
        }
        const regionCodes = member_region_codes.map(
            (item: regionCodeType) => item.region_code
        );
        return convertRegionCodesToSelectedRegions(regionCodes);
    }, [member_region_codes]);

    // birth_date 문자열을 Date 객체로 변환
    const selectedDate = useMemo(() => {
        if (!birth_date) {
            return new Date(2000, 0, 1);
        }
        const dateParts = birth_date.split("-");
        if (dateParts.length === 3) {
            const year = parseInt(dateParts[0], 10);
            const month = parseInt(dateParts[1], 10) - 1;
            const day = parseInt(dateParts[2], 10);
            if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                return new Date(year, month, day);
            }
        }
        return new Date(2000, 0, 1);
    }, [birth_date]);

    // iOS DatePicker에서 사용할 날짜 (임시 날짜가 있으면 사용, 없으면 selectedDate 사용)
    const datePickerValue = tempDate || selectedDate;

    const openDatePicker = () => {
        // 모달을 열 때 현재 birth_date를 기반으로 임시 날짜 초기화
        setTempDate(selectedDate);
        setShowDatePicker(true);
    };

    const pickImage = async () => {
        const permissionResult =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert("권한 필요", "갤러리에 접근하려면 권한이 필요합니다.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setValue("file_url", result.assets[0].uri);
        }
    };

    const handleDateChange = (event: any, date?: Date) => {
        if (Platform.OS === "android") {
            setShowDatePicker(false);
            if (event.type === "set" && date) {
                setValue("birth_date", formatDate(date));
            }
        } else {
            // iOS에서는 날짜 변경 시 임시 날짜만 업데이트 (확인 버튼을 누를 때까지 birth_date는 변경하지 않음)
            if (date) {
                setTempDate(date);
            }
        }
    };

    const handleDateConfirm = () => {
        // iOS에서 확인 버튼을 누를 때 임시 날짜를 사용하여 birth_date 업데이트
        if (tempDate) {
            setValue("birth_date", formatDate(tempDate));
        }
        setTempDate(null);
        setShowDatePicker(false);
    };

    const handleDateCancel = () => {
        // iOS에서 취소 버튼을 누를 때 임시 날짜 초기화
        setTempDate(null);
        setShowDatePicker(false);
    };

    const handleRegionRemove = (index: number) => {
        const newSelectedRegions = selectedRegions.filter(
            (_, i) => i !== index
        );
        // SelectedRegion[]를 regionCodeType[]로 변환
        const regionCodes = getRegionCodes(newSelectedRegions);
        const newMemberRegionCodes: regionCodeType[] = regionCodes.map(
            (code) => ({ region_code: code })
        );
        setValue("member_region_codes", newMemberRegionCodes);
    };

    return (
        <>
            {/* 프로필 사진 섹션 */}
            <Controller
                control={control}
                name="file_url"
                render={({ field: { value }, fieldState: { error } }) => (
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarWrapper}>
                            <Avatar
                                imageUri={value || undefined}
                                size="large"
                                onAddPress={pickImage}
                                onEditPress={pickImage}
                            />
                        </View>
                        {error && (
                            <Text style={styles.errorText}>
                                {error.message}
                            </Text>
                        )}
                    </View>
                )}
            />

            {/* 입력 폼 */}
            <View style={styles.form}>
                {/* 닉네임 */}
                <Controller
                    control={control}
                    name="nickname"
                    render={({
                        field: { onChange, value },
                        fieldState: { error },
                    }) => (
                        <View style={styles.inputWrapper}>
                            <View style={styles.labelRow}>
                                <Text style={styles.label}>
                                    {STEP1_LABELS.nickname}
                                </Text>
                                <Text style={styles.required}>*</Text>
                            </View>
                            <Input
                                placeholder={STEP1_PLACEHOLDERS.nickname}
                                value={value}
                                onChangeText={onChange}
                                state={
                                    error
                                        ? "error"
                                        : value
                                        ? "typed"
                                        : "placeholder"
                                }
                                errorMessage={error ? error.message : undefined}
                            />
                        </View>
                    )}
                />

                {/* 성별 / 생년월일 */}
                <View style={[styles.rowContainer]}>
                    <View style={{ flex: 2 }}>
                        {/* 성별 */}
                        <Controller
                            control={control}
                            name="gender"
                            render={({
                                field: { onChange, value },
                                fieldState: { error },
                            }) => (
                                <View style={styles.genderSection}>
                                    <View style={styles.labelRow}>
                                        <Text style={styles.label}>
                                            {STEP1_LABELS.gender}
                                        </Text>
                                        <Text style={styles.required}>*</Text>
                                    </View>
                                    <View style={styles.genderContainer}>
                                        {GENDER_OPTIONS.map((option) => (
                                            <View
                                                key={option.value}
                                                style={styles.genderOption}
                                            >
                                                <GenderChip
                                                    label={option.label}
                                                    selected={
                                                        value === option.value
                                                    }
                                                    onPress={() =>
                                                        onChange(option.value)
                                                    }
                                                />
                                            </View>
                                        ))}
                                    </View>
                                    {error && (
                                        <Text style={styles.errorText}>
                                            {error.message}
                                        </Text>
                                    )}
                                </View>
                            )}
                        />
                    </View>

                    {/* 생년월일 */}
                    <View style={{ flex: 3 }}>
                        <Controller
                            control={control}
                            name="birth_date"
                            render={({
                                field: { value },
                                fieldState: { error },
                            }) => (
                                <View
                                    style={[
                                        styles.birthDateSection,
                                        styles.halfWidth,
                                    ]}
                                >
                                    <BirthDateInput
                                        value={value}
                                        onPress={openDatePicker}
                                        label={STEP1_LABELS.birthDate}
                                        placeholder={
                                            STEP1_PLACEHOLDERS.birthDate
                                        }
                                        required
                                        errorMessage={
                                            error ? error.message : undefined
                                        }
                                    />
                                    {showDatePicker &&
                                        Platform.OS === "ios" && (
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
                                                    onPress={handleDateCancel}
                                                >
                                                    <Pressable
                                                        style={
                                                            styles.modalContent
                                                        }
                                                        onPress={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    >
                                                        <View
                                                            style={
                                                                styles.modalHeader
                                                            }
                                                        >
                                                            <Pressable
                                                                onPress={
                                                                    handleDateCancel
                                                                }
                                                            >
                                                                <Text
                                                                    style={
                                                                        styles.modalCancel
                                                                    }
                                                                >
                                                                    {
                                                                        DATE_PICKER_TEXTS.cancel
                                                                    }
                                                                </Text>
                                                            </Pressable>
                                                            <Text
                                                                style={
                                                                    styles.modalTitle
                                                                }
                                                            >
                                                                {
                                                                    DATE_PICKER_TEXTS.title
                                                                }
                                                            </Text>
                                                            <Pressable
                                                                onPress={
                                                                    handleDateConfirm
                                                                }
                                                            >
                                                                <Text
                                                                    style={
                                                                        styles.modalConfirm
                                                                    }
                                                                >
                                                                    {
                                                                        DATE_PICKER_TEXTS.confirm
                                                                    }
                                                                </Text>
                                                            </Pressable>
                                                        </View>
                                                        <DateTimePicker
                                                            value={
                                                                datePickerValue
                                                            }
                                                            mode="date"
                                                            display="spinner"
                                                            onChange={
                                                                handleDateChange
                                                            }
                                                            maximumDate={
                                                                DATE_PICKER_CONFIG.maximumDate
                                                            }
                                                            minimumDate={
                                                                DATE_PICKER_CONFIG.minimumDate
                                                            }
                                                            locale={
                                                                DATE_PICKER_CONFIG.locale
                                                            }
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
                                                maximumDate={
                                                    DATE_PICKER_CONFIG.maximumDate
                                                }
                                                minimumDate={
                                                    DATE_PICKER_CONFIG.minimumDate
                                                }
                                            />
                                        )}
                                    {error && (
                                        <Text style={styles.errorText}>
                                            {error.message}
                                        </Text>
                                    )}
                                </View>
                            )}
                        />
                    </View>
                </View>

                {/* 활동지역 */}
                <Controller
                    control={control}
                    name="member_region_codes"
                    render={({ field: { value }, fieldState: { error } }) => (
                        <View style={styles.inputWrapper}>
                            <View style={styles.labelRow}>
                                <Text style={styles.label}>
                                    {STEP1_LABELS.activityRegion}
                                </Text>
                                <Text style={styles.required}>*</Text>
                            </View>
                            <Pressable
                                style={styles.regionInputContainer}
                                onPress={() => setShowRegionModal(true)}
                            >
                                <View
                                    style={styles.inputWrapperInner}
                                    pointerEvents="none"
                                >
                                    <Input
                                        placeholder={STEP1_PLACEHOLDERS.activityRegion.replace(
                                            "3",
                                            "2"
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
                                    {selectedRegions.map((region, index) => {
                                        // "서울특별시 도봉구" → "서울•도봉구" 형식으로 변환
                                        const parts =
                                            region.fullName.split(" ");
                                        const city = simplifyCityName(parts[0]);
                                        const district = parts
                                            .slice(1)
                                            .join(" ");
                                        const formattedLabel = `${city}•${district}`;

                                        return (
                                            <Tag
                                                key={index}
                                                label={formattedLabel}
                                                onPress={() =>
                                                    handleRegionRemove(index)
                                                }
                                            />
                                        );
                                    })}
                                </View>
                            )}
                            {error && (
                                <Text style={styles.errorText}>
                                    {error.message}
                                </Text>
                            )}
                        </View>
                    )}
                />
            </View>

            {/* 활동지역 선택 모달 */}
            <RegionSelectModal
                visible={showRegionModal}
                selectedRegions={selectedRegions}
                onClose={() => setShowRegionModal(false)}
                onApply={(regions: SelectedRegion[]) => {
                    // SelectedRegion[]를 regionCodeType[]로 변환
                    const regionCodes = getRegionCodes(regions);
                    const memberRegionCodes: regionCodeType[] = regionCodes.map(
                        (code) => ({ region_code: code })
                    );
                    setValue("member_region_codes", memberRegionCodes);
                    setShowRegionModal(false);
                }}
                maxRegions={MAX_REGIONS}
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

    genderSection: {
        flex: 1,
        gap: 8,
    },
    birthDateSection: {
        flex: 1,
    },
    halfWidth: {
        gap: 8,
    },
    genderContainer: {
        flexDirection: "row",
        padding: 8,
        gap: 8,
        backgroundColor: Colors.extra[100],
        height: 52,
        borderRadius: BorderRadius.md,
        justifyContent: "space-between",
        alignItems: "center",
    },
    genderOption: {
        flex: 1,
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
        transform: [{ translateY: "-50%" }],
        zIndex: 1,
        pointerEvents: "none",
    },
    selectedRegionTags: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 8,
    },
    errorText: {
        ...Typography.caption,
        color: Colors.error,
        marginTop: 4,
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
