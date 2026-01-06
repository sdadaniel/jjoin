/**
 * 쪼인 삭제 액션 훅
 */

import { useDeleteRoom } from "@/hooks/mutations/room";

interface UseDeleteRoomActionParams {
    roomId: number;
    onSuccess?: () => void;
}

export function useDeleteRoomAction({
    roomId,
    onSuccess,
}: UseDeleteRoomActionParams) {
    const deleteRoomMutation = useDeleteRoom();

    const handleDeleteRoom = () => {
        deleteRoomMutation.mutate(roomId, {
            onSuccess,
        });
    };

    return {
        handleDeleteRoom,
    };
}
