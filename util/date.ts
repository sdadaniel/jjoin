/**
 * 날짜 유틸리티 함수
 */

/**
 * 날짜를 YYYY-MM-DD 형식으로 포맷팅
 * @param date 포맷팅할 Date 객체
 * @returns YYYY-MM-DD 형식의 문자열
 */
export const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

/**
 * 생년월일 문자열을 "YYYY. M. D" 형식으로 변환 (피그마 디자인용)
 * @param birthDate YYYY-MM-DD 형식의 생년월일 문자열 (예: "1997-01-01")
 * @returns "YYYY. M. D" 형식의 문자열 (예: "1997. 1. 1")
 */
export function formatBirthDateDisplay(birthDate?: string | null): string {
    if (!birthDate) {
        return "";
    }

    // YYYY-MM-DD 형식 파싱
    const parts = birthDate.split("-");
    if (parts.length < 3) {
        return birthDate; // 형식이 맞지 않으면 원본 반환
    }

    const year = parts[0];
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);

    if (
        isNaN(month) ||
        month < 1 ||
        month > 12 ||
        isNaN(day) ||
        day < 1 ||
        day > 31
    ) {
        return birthDate; // 유효하지 않은 날짜이면 원본 반환
    }

    return `${year}. ${month}. ${day}`;
}

/**
 * 생년월일 문자열을 "YYYY년 M월" 형식으로 변환
 * @param birthDate YYYY-MM-DD 형식의 생년월일 문자열 (예: "1997-01-01")
 * @returns "YYYY년 M월" 형식의 문자열 (예: "1997년 1월")
 */
export function formatBirthDate(birthDate?: string | null): string {
    if (!birthDate) {
        return "생년월일 정보 없음";
    }

    // YYYY-MM-DD 형식 파싱
    const parts = birthDate.split("-");
    if (parts.length < 2) {
        return birthDate; // 형식이 맞지 않으면 원본 반환
    }

    const year = parts[0];
    const month = parseInt(parts[1], 10);

    if (isNaN(month) || month < 1 || month > 12) {
        return birthDate; // 유효하지 않은 월이면 원본 반환
    }

    return `${year}년 ${month}월`;
}
