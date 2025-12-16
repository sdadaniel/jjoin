/**
 * 쪼인 만들기 폼 validation schema
 */

import { SelectedRegion } from "@/constants/regions";
import * as yup from "yup";

export interface MakeJoinFormValues {
    title: string;
    category: string | null; // 영어 카테고리 ID (단일 값)
    region: SelectedRegion | null; // 활동지역 (단일 값)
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
    category: yup
        .string()
        .nullable()
        .required("카테고리를 선택해주세요")
        .test(
            "is-category",
            "카테고리를 선택해주세요",
            (value) => value !== null
        ),
    region: yup
        .object()
        .shape({
            regionId: yup.string().required(),
            regionName: yup.string().required(),
            district: yup.string().required(),
            fullName: yup.string().required(),
        })
        .nullable()
        .required("활동지역을 선택해주세요")
        .test(
            "is-region",
            "활동지역을 선택해주세요",
            (value) => value !== null
        ),
    description: yup
        .string()
        .required("모임소개를 입력해주세요")
        .test(
            "character-count",
            "모임소개를 20자 이상 입력해주세요",
            (value) => {
                if (!value) return false;
                return value.replace(/\s/g, "").length >= 20;
            }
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
