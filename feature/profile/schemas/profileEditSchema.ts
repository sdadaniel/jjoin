/**
 * 프로필 편집 폼 validation schema
 */

import { categoryIdType, regionCodeType } from "@/service/member/type";
import * as yup from "yup";

export interface ProfileEditFormValues {
    // 기본 정보
    nickname: string;
    gender: "M" | "F";
    member_region_codes: regionCodeType[];
    file_url: string;
    birth_date: string;

    // 관심분야
    member_category: categoryIdType[];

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
        .mixed<"M" | "F">()
        .required("성별을 선택해주세요")
        .test("is-gender", "성별을 선택해주세요", (value) => value !== null),
    birth_date: yup
        .string()
        .required("생년월일을 선택해주세요")
        .test(
            "is-date",
            "생년월일을 선택해주세요",
            (value) => !!value && value.trim().length > 0
        ),
    member_region_codes: yup
        .array()
        .of(
            yup.object().shape({
                region_code: yup.string().required(),
            })
        )
        .min(1, "활동지역을 선택해주세요")
        .max(2, "활동지역은 최대 2개까지 선택할 수 있어요"),
    file_url: yup
        .string()
        .required("프로필 이미지를 선택해주세요")
        .test(
            "is-image",
            "프로필 이미지를 선택해주세요",
            (value) => !!value && value.trim().length > 0
        ),
    member_category: yup
        .array()
        .of(yup.object())
        .min(1, "관심분야를 최소 1개 이상 선택해주세요")
        .max(5, "관심분야를 최대 5개까지 선택할 수 있어요"),

    introduction: yup.string().max(300, "자기소개는 300자 이내로 입력해주세요"),
});
