/**
 * 프로필 편집 기본 정보 입력 컴포넌트
 * react-hook-form Controller를 사용한 구현
 */

import { Avatar, Input, RegionSelectModal, Tag } from "@/components/ui";
import { BorderRadius, Colors, Typography } from "@/constants/designTokens";
import { MAX_REGIONS } from "@/feature/profile/const";
import { BirthDateInput } from "@/sections/auth/sign-up/BirthDateInput";
import {
    DATE_PICKER_CONFIG,
    DATE_PICKER_TEXTS,
    GENDER_OPTIONS,
    STEP1_LABELS,
    STEP1_PLACEHOLDERS,
} from "@/sections/auth/sign-up/const";
import { GenderChip } from "@/sections/auth/sign-up/GenderChip";
import { formatDate } from "@/util/date";
import { simplifyCityName } from "@/util/regions";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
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
    const {
        control,
        setValue,
        formState: { errors },
    } = useFormContext<ProfileEditFormValues>();

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showRegionModal, setShowRegionModal] = useState(false);

    const selectedDate = useWatch({ control, name: "selectedDate" });
    const selectedRegions = useWatch({ control, name: "selectedRegions" });

    const openDatePicker = () => {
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
            setValue("profileImage", result.assets[0].uri);
        }
    };

    const handleDateChange = (event: any, date?: Date) => {
        if (Platform.OS === "android") {
            setShowDatePicker(false);
            if (event.type === "set" && date) {
                setValue("selectedDate", date);
                setValue("birthDate", formatDate(date));
            }
        } else {
            // iOS에서는 날짜 변경 시 selectedDate와 birthDate 모두 업데이트
            if (date) {
                setValue("selectedDate", date);
                setValue("birthDate", formatDate(date));
            }
        }
    };

    const handleDateConfirm = () => {
        // iOS에서 확인 버튼을 누를 때 최신 selectedDate 값을 사용하여 birthDate 업데이트
        if (selectedDate) {
            setValue("birthDate", formatDate(selectedDate));
        }
        setShowDatePicker(false);
    };

    const handleRegionRemove = (index: number) => {
        const newRegions = selectedRegions.filter((_, i) => i !== index);
        setValue("selectedRegions", newRegions);
    };

    return (
        <>
            {/* 프로필 사진 섹션 */}
            <Controller
                control={control}
                name="profileImage"
                render={({ field: { value } }) => (
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarWrapper}>
                            <Avatar
                                imageUri={value || undefined}
                                size="large"
                                onAddPress={pickImage}
                                onEditPress={pickImage}
                            />
                        </View>
                        {errors.profileImage && (
                            <Text style={styles.errorText}>
                                {errors.profileImage.message}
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
                    render={({ field: { onChange, value } }) => (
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
                                state={value ? "typed" : "placeholder"}
                                errorMessage={errors.nickname?.message}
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
                            render={({ field: { onChange, value } }) => (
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
                                    {errors.gender && (
                                        <Text style={styles.errorText}>
                                            {errors.gender.message}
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
                            name="birthDate"
                            render={({ field: { value } }) => (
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
                                        errorMessage={errors.birthDate?.message}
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
                                                    onPress={() =>
                                                        setShowDatePicker(false)
                                                    }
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
                                                            value={selectedDate}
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
                                    {errors.birthDate && (
                                        <Text style={styles.errorText}>
                                            {errors.birthDate.message}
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
                    name="selectedRegions"
                    render={({ field: { value, onChange } }) => (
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
                            {value.length > 0 && (
                                <View style={styles.selectedRegionTags}>
                                    {value.map((region, index) => {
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
                            {errors.selectedRegions && (
                                <Text style={styles.errorText}>
                                    {errors.selectedRegions.message}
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
                onApply={(regions) => {
                    setValue("selectedRegions", regions);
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
