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
