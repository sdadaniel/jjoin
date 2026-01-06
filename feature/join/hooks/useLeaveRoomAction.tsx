/**
 * 쪼인 나가기 액션 훅
 */

import { useLeaveRoom } from "@/hooks/mutations/room";

interface UseLeaveRoomActionParams {
    roomId: number;
    roomMemberId: number;
    onSuccess?: () => void;
}

export function useLeaveRoomAction({
    roomId,
    roomMemberId,
    onSuccess,
}: UseLeaveRoomActionParams) {
    const leaveRoomMutation = useLeaveRoom();

    const handleLeaveRoom = () => {
        leaveRoomMutation.mutate(
            {
                room_member_id: roomMemberId,
                room_id: roomId,
            },
            {
                onSuccess,
            }
        );
    };

    return {
        handleLeaveRoom,
    };
}
