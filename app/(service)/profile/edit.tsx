import { Header } from "@/components/layout";
import { Button, Spacer, useToast } from "@/components/ui";
import { Colors, Spacing } from "@/constants/designTokens";
import {
    BasicInfoForm,
    InterestsForm,
    IntroductionForm,
} from "@/feature/profile/components";
import { ProfileEditProvider, useProfileEdit } from "@/feature/profile/context";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

const EditProfileScreenContent = () => {
    const { showToast } = useToast();
    useEffect(() => {
        showToast("최대 2개까지 선택할 수 있어요");
    }, [showToast]);
    const router = useRouter();
    const [showInterestModal, setShowInterestModal] = useState(false);
    const {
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
        handleDateChange,
        handleRegionApply,
        selectedInterests,
        setSelectedInterests,
        introduction,
        setIntroduction,
        loading,
        isFormValid,
        handleSubmit,
    } = useProfileEdit();

    return (
        <View style={styles.container}>
            <Header title="프로필 편집" onBackPress={() => router.back()} />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* 기본 정보 폼 */}
                <BasicInfoForm
                    profileImage={profileImage}
                    onProfileImageChange={setProfileImage}
                    nickname={nickname}
                    onNicknameChange={setNickname}
                    gender={gender}
                    onGenderChange={setGender}
                    birthDate={birthDate}
                    onBirthDateChange={setBirthDate}
                    selectedDate={selectedDate}
                    onSelectedDateChange={setSelectedDate}
                    showDatePicker={showDatePicker}
                    onShowDatePickerChange={setShowDatePicker}
                    onDateChange={handleDateChange}
                    selectedRegions={selectedRegions}
                    onSelectedRegionsChange={setSelectedRegions}
                    showRegionModal={showRegionModal}
                    onShowRegionModalChange={setShowRegionModal}
                    onRegionApply={handleRegionApply}
                    loading={loading}
                    maxRegions={2} // 프로필 수정은 최대 2개
                />

                <Spacer size={24} />

                {/* 관심분야 폼 */}
                <InterestsForm
                    selectedInterests={selectedInterests}
                    onSelectedInterestsChange={setSelectedInterests}
                    showInterestModal={showInterestModal}
                    onShowInterestModalChange={setShowInterestModal}
                />

                <Spacer size={24} />

                {/* 자기소개 폼 */}
                <IntroductionForm
                    introduction={introduction}
                    onIntroductionChange={setIntroduction}
                />

                <Spacer size={100} />
            </ScrollView>

            {/* 하단 버튼 */}
            <View style={styles.bottomContainer}>
                <Button
                    title="작성 완료"
                    onPress={handleSubmit}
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

export default function EditProfileScreen() {
    return (
        <ProfileEditProvider>
            <EditProfileScreenContent />
        </ProfileEditProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.lg,
        paddingTop: 24,
        paddingBottom: 100,
    },
    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.lg,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
});
