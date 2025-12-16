/**
 * 쪼인 만들기 폼 validation schema
 */

import { SelectedRegion } from "@/constants/regions";
import * as yup from "yup";

export interface SelectedCategory {
    mainCategory: string;
    subCategory: string;
}

export interface MakeJoinFormValues {
    title: string;
    categories: SelectedCategory[];
    regions: SelectedRegion[];
    description: string;
    images: string[];
    maxParticipants: string;
}

export const makeJoinSchema = yup.object().shape({
    title: yup
        .string()
        .required("쪼인명을 입력해주세요")
        .trim()
        .min(2, "2자 이상 입력해주세요")
        .max(30, "30자 이내로 작성해주세요"),
    categories: yup
        .array()
        .of(
            yup.object().shape({
                mainCategory: yup.string().required(),
                subCategory: yup.string().required(),
            })
        )
        .min(1, "카테고리를 선택해주세요")
        .max(5, "카테고리는 최대 5개까지 선택할 수 있어요")
        .required("카테고리를 선택해주세요"),
    regions: yup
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
        .max(5, "활동지역은 최대 5개까지 선택할 수 있어요"),
    description: yup
        .string()
        .required("모임소개를 입력해주세요")
        .test(
            "character-count",
            "모임소개를 입력해주세요",
            (value) => !!(value && value.replace(/\s/g, "").length > 0)
        )
        .test(
            "character-limit",
            "500자 이내로 작성해주세요",
            (value) => !value || value.replace(/\s/g, "").length <= 500
        ),
    images: yup
        .array()
        .of(yup.string().required())
        .min(1, "대표사진을 선택해주세요")
        .max(5, "대표사진은 최대 5장까지 선택할 수 있어요"),
    maxParticipants: yup
        .string()
        .required("최대정원을 입력해주세요")
        .test(
            "is-number",
            "최대 정원은 2명 이상, 300명 이하로 설정할 수 있어요",
            (value) => {
                if (!value) return false;
                const num = parseInt(value, 10);
                return !isNaN(num) && num >= 2 && num <= 300;
            }
        ),
});
