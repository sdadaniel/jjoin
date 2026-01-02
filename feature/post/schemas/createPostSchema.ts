/**
 * 게시글 작성 폼 validation schema
 */

import * as yup from "yup";

export interface CreatePostFormValues {
    title: string; // 제목
    content: string; // 내용
    file_url: string[]; // 이미지 URL 배열
    notice_yn: boolean; // 공지사항 여부
}

export const createPostSchema = yup.object().shape({
    title: yup
        .string()
        .required("제목을 입력해주세요")
        .trim()
        .min(2, "제목을 입력해주세요")
        .max(30, "30자 이내로 작성해주세요"),
    content: yup
        .string()
        .required("내용을 입력해주세요")
        .trim()
        .min(1, "내용을 입력해주세요"),
    file_url: yup
        .array()
        .of(yup.string().required())
        .min(1, "이미지를 1장 이상 선택해주세요")
        .max(5, "이미지는 최대 5장까지 선택할 수 있어요"),
    notice_yn: yup.boolean().default(false),
});
