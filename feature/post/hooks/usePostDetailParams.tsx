/**
 * 게시글 상세 화면 params 검증 훅
 */

import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Alert } from "react-native";

interface UsePostDetailParamsParams {
    postId: number | null;
    roomId: number | null;
}

export function usePostDetailParams({
    postId,
    roomId,
}: UsePostDetailParamsParams) {
    const router = useRouter();

    useEffect(() => {
        if (!postId || !roomId) {
            Alert.alert("알림", "올바르지 않은 접근입니다.", [
                {
                    text: "확인",
                    onPress: () => {
                        router.back();
                    },
                },
            ]);
        }
    }, [postId, roomId, router]);

    const isValid = !!(postId && roomId);

    return {
        isValid,
    };
}
