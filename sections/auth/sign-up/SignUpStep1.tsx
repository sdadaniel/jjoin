/**
 * 회원가입 1단계 컴포넌트 - 기본 정보 입력
 */

import { BasicInfoForm } from "@/feature/profile/components";
import { useSignUp } from "./context/SignUpContext";

export function SignUpStep1() {
    const {
        nickname,
        setNickname,
        gender,
        setGender,
        birthDate,
        setBirthDate,
        selectedRegions,
        setSelectedRegions,
        profileImage,
        setProfileImage,
        showRegionModal,
        setShowRegionModal,
        showDatePicker,
        setShowDatePicker,
        selectedDate,
        setSelectedDate,
        loading,
        handleDateChange,
        handleRegionApply,
    } = useSignUp();

    return (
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
            maxRegions={3} // 회원가입은 최대 3개
        />
    );
}
