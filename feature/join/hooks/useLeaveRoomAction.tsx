/**
 * 쪼인 나가기 액션 훅
 */

import { Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import { useLeaveRoom } from "@/hooks/mutations/room";
import { useConfirmModalStore } from "@/store";
import { useRouter } from "expo-router";
import { Alert } from "react-native";
import { Text } from "tamagui";

interface UseLeaveRoomActionParams {
    roomId: number;
    members: any[];
}

export function useLeaveRoomAction({
    roomId,
    members,
}: UseLeaveRoomActionParams) {
    const { user } = useAuth();
    const router = useRouter();
    const leaveRoomMutation = useLeaveRoom();
    const { show: showConfirmModal } = useConfirmModalStore();

    const handleLeaveRoom = () => {
        // 현재 사용자의 room_member id 찾기
        const currentUserRoomMember = members.find(
            (member: any) => member.member?.id === user?.id
        );
        const currentUserRoomMemberId = currentUserRoomMember?.id;

        if (!currentUserRoomMemberId || !roomId) {
            Alert.alert("오류", "쪼인 나가기 정보를 찾을 수 없습니다.");
            return;
        }

        showConfirmModal({
            content: (
                <Text style={[Typography.subtitleLarge]}>
                    정말 쪼인을 나가시겠어요?{"\n"}
                    가입한 멤버들과 다시 모일 수 없어요.
                </Text>
            ),
            confirmText: "유지하기",
            cancelText: "조인 탈퇴",
            confirmVariant: "fill",
            cancelVariant: "line",
            onConfirm: () => {
                leaveRoomMutation.mutate(
                    {
                        room_member_id: currentUserRoomMemberId,
                        room_id: roomId,
                    },
                    {
                        onSuccess: () => {
                            router.back();
                        },
                        onError: (error: Error) => {
                            Alert.alert(
                                "오류",
                                error.message ||
                                    "쪼인 나가기 중 오류가 발생했습니다."
                            );
                        },
                    }
                );
            },
        });
    };

    return {
        handleLeaveRoom,
    };
}
