/**
 * 쪼인 가입하기 액션 훅
 */

import { useJoinRoom } from "@/hooks/mutations/room";
import { Alert } from "react-native";

interface UseJoinRoomActionParams {
    roomId: number;
    memberId: number;
}

export function useJoinRoomAction({
    roomId,
    memberId,
}: UseJoinRoomActionParams) {
    const joinRoomMutation = useJoinRoom();

    const handleJoinRoom = (
        onSuccess?: () => void,
        onError?: (error: Error) => void
    ) => {
        joinRoomMutation.mutate(
            {
                room_id: roomId,
                member_id: memberId,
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
                    onError?.(error);
                },
            }
        );
    };

    return {
        handleJoinRoom,
        isPending: joinRoomMutation.isPending,
    };
}
