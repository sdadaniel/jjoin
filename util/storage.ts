import { supabase } from "./supabase";

/**
 * Supabase Storage 버킷 이름 상수
 */
export const STORAGE_BUCKET_PROFILE_IMAGE = "profile-image";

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
 * 이미 절대 URL이면 그대로 반환합니다.
 */
export function resolveSupabaseImageUrl(path?: string | null) {
    if (!path) {
        return undefined;
    }
    if (path.startsWith("http://") || path.startsWith("https://")) {
        console.log("[resolveSupabaseImageUrl] already full URL:", path);
        return path;
    }

    const { data } = supabase.storage
        .from(STORAGE_BUCKET_PROFILE_IMAGE)
        .getPublicUrl(path);

    return data.publicUrl;
}
