/**
 * 쪼인 만들기 폼 validation schema
 */

import * as yup from "yup";

export interface MakeJoinFormValues {
    name: string; // 쪼인명 (API: name)
    category_id: number | null; // 카테고리 ID (API: category_id)
    region_code: string | null; // 지역 코드 (API: region_code)
    description: string; // 모임소개 (API: description)
    file_url: string[]; // 이미지 URL 배열 (API: file_url)
    main_file_url: string; // 대표 이미지 URL (API: main_file_url, file_url[0]에서 자동 설정)
    max_members: number; // 최대 정원 (API: max_members)
    link_url: string; // 링크 URL (API: link_url, 선택적)
}

export const makeJoinSchema = yup.object().shape({
    name: yup
        .string()
        .required("쪼인명을 입력해주세요")
        .trim()
        .min(2, "2자 이상 입력해주세요")
        .max(30, "30자 이내로 작성해주세요"),
    category_id: yup
        .number()
        .nullable()
        .required("카테고리를 선택해주세요")
        .test(
            "is-category",
            "카테고리를 선택해주세요",
            (value) => value !== null && value > 0
        ),
    region_code: yup
        .string()
        .nullable()
        .required("활동지역을 선택해주세요")
        .test(
            "is-region",
            "활동지역을 선택해주세요",
            (value) => value !== null && value.trim().length > 0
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
    file_url: yup
        .array()
        .of(yup.string().required())
        .min(1, "대표사진을 선택해주세요")
        .max(5, "대표사진은 최대 5장까지 선택할 수 있어요"),
    main_file_url: yup.string().default(""),
    max_members: yup
        .number()
        .required("최대정원을 입력해주세요")
        .min(2, "최대 정원은 2명 이상이어야 합니다")
        .max(300, "최대 정원은 300명 이하여야 합니다"),
    link_url: yup.string().default(""),
});
