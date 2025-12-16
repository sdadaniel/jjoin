/**
 * 회원가입 폼 validation schema
 */

import { SelectedRegion } from "@/constants/regions";
import * as yup from "yup";

export type MeetingForm = "online" | "offline" | null;
export type MeetingFrequency = "regular" | "one-time" | null;
export type MeetingAtmosphere = "professional" | "casual" | null;

export interface SignUpFormValues {
    // 1단계: 기본 정보
    nickname: string;
    gender: "male" | "female" | null;
    birthDate: string;
    selectedRegions: SelectedRegion[];
    profileImage: string | null;
    selectedDate: Date;

    // 2단계: 모임 유형
    meetingForm: MeetingForm;
    meetingFrequency: MeetingFrequency;
    meetingAtmosphere: MeetingAtmosphere;

    // 3단계: 관심분야
    selectedInterests: string[];
}

// 단계별 스키마
export const step1Schema = yup.object().shape({
    nickname: yup
        .string()
        .required("닉네임을 입력해주세요")
        .trim()
        .min(2, "닉네임은 2자 이상 입력해주세요")
        .max(10, "닉네임은 10자 이내로 입력해주세요"),
    gender: yup
        .mixed<"male" | "female" | null>()
        .required("성별을 선택해주세요")
        .test("is-gender", "성별을 선택해주세요", (value) => value !== null),
    birthDate: yup
        .string()
        .required("생년월일을 선택해주세요")
        .test(
            "is-date",
            "생년월일을 선택해주세요",
            (value) => !!value && value.trim().length > 0
        ),
    selectedRegions: yup
        .array()
        .of(
            yup.object().shape({
                regionId: yup.string().required(),
                regionName: yup.string().required(),
                district: yup.string().required(),
                fullName: yup.string().required(),
            })
        )
        .min(1, "활동지역을 선택해주세요")
        .max(3, "활동지역은 최대 3개까지 선택할 수 있어요"),
    profileImage: yup
        .string()
        .nullable()
        .required("프로필 이미지를 선택해주세요")
        .test(
            "is-image",
            "프로필 이미지를 선택해주세요",
            (value) => value !== null
        ),
    selectedDate: yup.date().required(),
});

export const step2Schema = yup.object().shape({
    meetingForm: yup
        .mixed<MeetingForm>()
        .required("모임 형태를 선택해주세요")
        .test("is-form", "모임 형태를 선택해주세요", (value) => value !== null),
    meetingFrequency: yup
        .mixed<MeetingFrequency>()
        .required("모임 빈도를 선택해주세요")
        .test(
            "is-frequency",
            "모임 빈도를 선택해주세요",
            (value) => value !== null
        ),
    meetingAtmosphere: yup
        .mixed<MeetingAtmosphere>()
        .required("모임 분위기를 선택해주세요")
        .test(
            "is-atmosphere",
            "모임 분위기를 선택해주세요",
            (value) => value !== null
        ),
});

export const step3Schema = yup.object().shape({
    selectedInterests: yup
        .array()
        .of(yup.string().required())
        .min(1, "관심분야를 최소 1개 이상 선택해주세요"),
});

export const signUpSchema = yup.object().shape({
    nickname: step1Schema.fields.nickname,
    gender: step1Schema.fields.gender,
    birthDate: step1Schema.fields.birthDate,
    selectedRegions: step1Schema.fields.selectedRegions,
    profileImage: step1Schema.fields.profileImage,
    selectedDate: step1Schema.fields.selectedDate,
    meetingForm: step2Schema.fields.meetingForm,
    meetingFrequency: step2Schema.fields.meetingFrequency,
    meetingAtmosphere: step2Schema.fields.meetingAtmosphere,
    selectedInterests: step3Schema.fields.selectedInterests,
});
