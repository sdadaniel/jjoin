/**
 * 프로필 편집 폼 validation schema
 */

import { SelectedRegion } from "@/constants/regions";
import * as yup from "yup";

export interface ProfileEditFormValues {
    // 기본 정보
    nickname: string;
    gender: "male" | "female" | null;
    birthDate: string;
    selectedRegions: SelectedRegion[];
    profileImage: string | null;
    selectedDate: Date;

    // 관심분야
    selectedInterests: string[];

    // 자기소개
    introduction: string;
}

export const profileEditSchema = yup.object().shape({
    nickname: yup
        .string()
        .required("닉네임을 입력해주세요")
        .trim()
        .min(2, "닉네임은 2자 이상 입력해주세요")
        .max(10, "닉네임은 10자 이내로 입력해주세요"),
    gender: yup
        .mixed<"male" | "female">()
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
        .max(2, "활동지역은 최대 2개까지 선택할 수 있어요"),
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
    selectedInterests: yup
        .array()
        .of(yup.string().required())
        .min(1, "관심분야를 최소 1개 이상 선택해주세요"),
    introduction: yup.string().max(300, "자기소개는 300자 이내로 입력해주세요"),
});
