/**
 * 쪼인 가입하기 액션 훅
 */

import { useAuth } from "@/context";
import { useJoinRoom } from "@/hooks/mutations/room";
import { Alert } from "react-native";

interface UseJoinRoomActionParams {
    roomId: number;
    isRecruiting: boolean;
    onSuccess?: () => void;
}

export function useJoinRoomAction({
    roomId,
    isRecruiting,
    onSuccess,
}: UseJoinRoomActionParams) {
    const { user } = useAuth();
    const joinRoomMutation = useJoinRoom();

    const handleJoinRoom = () => {
        if (!user?.id) {
            Alert.alert("오류", "로그인이 필요합니다.");
            return;
        }

        if (!isRecruiting) {
            Alert.alert("알림", "모집이 마감되었습니다.");
            return;
        }

        joinRoomMutation.mutate(
            {
                room_id: roomId,
                member_id: user.id,
            },
            {
                onSuccess: () => {
                    Alert.alert("성공", "쪼인에 가입되었습니다.");
                    onSuccess?.();
                },
                onError: (error: Error) => {
                    Alert.alert(
                        "오류",
                        error.message || "쪼인 가입 중 문제가 발생했습니다."
                    );
                },
            }
        );
    };

    return {
        handleJoinRoom,
        isPending: joinRoomMutation.isPending,
    };
}
