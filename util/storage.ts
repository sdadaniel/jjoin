import { supabase } from "./supabase";

/**
 * Supabase Storage 버킷 이름 상수
 */
export const STORAGE_BUCKET_PROFILE_IMAGE = "profile-image";
export const STORAGE_BUCKET_POST_IMAGE = "post-image";

export type StorageBucket =
    | typeof STORAGE_BUCKET_PROFILE_IMAGE
    | typeof STORAGE_BUCKET_POST_IMAGE;

/**
 * 버킷이 public인지 확인
 */
export async function checkBucketIsPublic(): Promise<boolean> {
    try {
        // public 버킷이면 파일 목록을 인증 없이 가져올 수 있음
        const { data, error } = await supabase.storage
            .from(STORAGE_BUCKET_PROFILE_IMAGE)
            .list("", { limit: 1 });

        if (error) {
            console.error("[checkBucketIsPublic] Error:", error);
            console.log(
                "[checkBucketIsPublic] Bucket is likely NOT public. Error message:",
                error.message
            );
            return false;
        }

        console.log("[checkBucketIsPublic] Bucket appears to be PUBLIC");
        return true;
    } catch (error) {
        console.error("[checkBucketIsPublic] Exception:", error);
        return false;
    }
}

/**
 * 파일이 Storage에 존재하는지 확인
 */
export async function checkFileExists(path: string): Promise<boolean> {
    try {
        const { data, error } = await supabase.storage
            .from(STORAGE_BUCKET_PROFILE_IMAGE)
            .list(path.split("/").slice(0, -1).join("/") || "", {
                search: path.split("/").pop() || "",
            });

        if (error) {
            console.error("[checkFileExists] Error:", error);
            return false;
        }

        const fileName = path.split("/").pop();
        const exists = data?.some((file) => file.name === fileName) ?? false;
        console.log(
            "[checkFileExists] File exists:",
            exists,
            "for path:",
            path
        );
        return exists;
    } catch (error) {
        console.error("[checkFileExists] Exception:", error);
        return false;
    }
}

/**
 * Supabase 스토리지 내 public/profile-image 경로를 절대 URL로 변환.
 * 이미 절대 URL이거나 로컬 파일 경로면 그대로 반환합니다.
 */
export function resolveSupabaseImageUrl(
    path?: string | null,
    bucket: StorageBucket = STORAGE_BUCKET_PROFILE_IMAGE
) {
    if (!path || typeof path !== "string") {
        return undefined;
    }
    // 이미 절대 URL이면 그대로 반환
    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }
    // 로컬 파일 경로면 그대로 반환 (ImagePicker로 선택한 이미지 등)
    if (path.startsWith("file://")) {
        return path;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);

    return data.publicUrl;
}

/**
 * URI에서 MIME 타입 추론
 */
function inferMimeType(uri: string): string {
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
}

/**
 * 로컬 파일인지 확인 (file:// 또는 http://localhost로 시작)
 */
function isLocalFile(uri: string): boolean {
    return uri.startsWith("file://") || uri.startsWith("http://localhost");
}

/**
 * Storage 경로인지 확인 (http:// 또는 https://로 시작하지 않는 경우)
 */
function isStoragePath(path: string): boolean {
    return !path.startsWith("http://") && !path.startsWith("https://");
}

/**
 * 고유한 파일명 생성 (캐싱 문제 방지)
 */
function generateUniqueFileName(originalFileName: string): string {
    const [nameWithoutExt, ext] = originalFileName.split(".");
    const timestamp = Date.now();
    const randomNum = Math.floor(Math.random() * 10000);
    return `${nameWithoutExt}_${timestamp}_${randomNum}.${ext || "jpg"}`;
}

/**
 * 기존 프로필 이미지 삭제
 */
async function deleteOldProfileImage(oldFileUrl: string): Promise<void> {
    if (!isStoragePath(oldFileUrl)) {
        return; // 외부 URL은 삭제하지 않음
    }

    const { error } = await supabase.storage
        .from(STORAGE_BUCKET_PROFILE_IMAGE)
        .remove([oldFileUrl]);

    if (error) {
        console.warn("기존 이미지 삭제 실패:", error.message);
    }
}

/**
 * 프로필 이미지를 Supabase Storage에 업로드
 * @param profileImageUri - 업로드할 이미지 URI (file:// 또는 http://localhost)
 * @param oldFileUrl - 기존 이미지 경로 (삭제용, null 가능)
 * @returns 새로 업로드된 파일 경로
 */
export async function uploadProfileImage(
    profileImageUri: string,
    oldFileUrl: string | null
): Promise<string> {
    // 로컬 파일이 아니면 그대로 반환
    if (!isLocalFile(profileImageUri)) {
        return profileImageUri;
    }

    // 파일 읽기
    const fetchRes = await fetch(profileImageUri);
    const contentType =
        fetchRes.headers.get("content-type") || inferMimeType(profileImageUri);
    const arrayBuffer = await fetchRes.arrayBuffer();

    // 고유 파일명 생성
    const originalFileName = profileImageUri.split("/").pop() || "image.jpg";
    const fileName = generateUniqueFileName(originalFileName);

    // 업로드
    const { data: uploadData, error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET_PROFILE_IMAGE)
        .upload(fileName, arrayBuffer, {
            contentType,
        });

    if (uploadError) {
        throw uploadError;
    }

    // 기존 이미지 삭제 (비동기, 에러는 무시)
    if (oldFileUrl) {
        deleteOldProfileImage(oldFileUrl).catch((error) => {
            console.warn("기존 이미지 삭제 중 오류:", error);
        });
    }

    return uploadData.path;
}

/**
 * Supabase Storage URL에서 경로 추출
 * @param url - Supabase Storage URL
 * @param bucket - Storage 버킷 이름
 * @returns Storage 경로 (추출 실패 시 null)
 */
function extractStoragePathFromUrl(
    url: string,
    bucket: StorageBucket
): string | null {
    if (url.includes("/storage/v1/object/public/")) {
        const urlParts = url.split("/storage/v1/object/public/");
        if (urlParts.length > 1) {
            const pathParts = urlParts[1].split("/");
            const urlBucket = pathParts[0];
            const path = pathParts.slice(1).join("/");
            if (urlBucket === bucket) {
                return path;
            }
        }
    }
    return null;
}

/**
 * 여러 이미지를 Supabase Storage에 업로드
 * @param fileUrls - 업로드할 이미지 URI 배열
 * @param bucket - Storage 버킷 이름 (기본값: post-image)
 * @param extractPathFromUrl - HTTP URL에서 Storage 경로를 추출할지 여부 (기본값: false)
 * @returns 업로드된 파일 경로 배열
 */
export async function uploadImages(
    fileUrls: string[],
    bucket: StorageBucket = STORAGE_BUCKET_POST_IMAGE,
    extractPathFromUrl: boolean = false
): Promise<string[]> {
    const uploadedFileUrls: string[] = [];

    if (!fileUrls || fileUrls.length === 0) {
        return uploadedFileUrls;
    }

    for (const fileUrl of fileUrls) {
        // HTTP/HTTPS URL인 경우
        if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
            if (extractPathFromUrl) {
                // Storage URL에서 경로 추출
                const path = extractStoragePathFromUrl(fileUrl, bucket);
                if (path) {
                    uploadedFileUrls.push(path);
                    continue;
                }
                // 경로를 추출할 수 없는 경우 스킵
                continue;
            } else {
                // URL 그대로 사용
                uploadedFileUrls.push(fileUrl);
                continue;
            }
        }

        // 로컬 파일인지 확인 (file://로 시작하는 경우만 업로드)
        const isLocalFile = fileUrl.startsWith("file://");

        if (isLocalFile) {
            // 파일 경로에서 파일명 추출
            const originalFileName = fileUrl.split("/").pop() || "image.jpg";
            const fileName = generateUniqueFileName(originalFileName);

            // file_url을 파일로 읽어 Supabase Storage에 업로드
            const fetchRes = await fetch(fileUrl);
            const contentType =
                fetchRes.headers.get("content-type") || inferMimeType(fileUrl);
            const arrayBuffer = await fetchRes.arrayBuffer();

            const { data: uploadData, error: uploadError } =
                await supabase.storage
                    .from(bucket)
                    .upload(fileName, arrayBuffer, {
                        contentType,
                    });

            if (uploadError) {
                throw uploadError;
            }

            uploadedFileUrls.push(uploadData.path);
        } else {
            // 기존 경로 그대로 사용 (이미 path 형태인 경우)
            uploadedFileUrls.push(fileUrl);
        }
    }

    return uploadedFileUrls;
}
