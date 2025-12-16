/**
 * 파일 관련 유틸리티 함수
 */

/**
 * 파일 URI에서 MIME 타입을 추론
 * @param uri 파일 URI
 * @returns MIME 타입 문자열
 */
export const inferMimeType = (uri: string): string => {
    const ext = uri.split(".").pop()?.toLowerCase();
    switch (ext) {
        case "jpg":
        case "jpeg":
            return "image/jpeg";
        case "png":
            return "image/png";
        case "heic":
        case "heif":
            return "image/heic";
        case "webp":
            return "image/webp";
        default:
            return "application/octet-stream";
    }
};
