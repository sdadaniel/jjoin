/**
 * 쪼인 상세 데이터 및 액션 훅
 */

import { Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import { useCategories } from "@/hooks/common";
import { useJoinRoomAction } from "./useJoinRoomAction";
import { useLeaveRoomAction } from "./useLeaveRoomAction";
import { useRoomByRoomId } from "@/hooks/queries/room";
import { useConfirmModalStore } from "@/store";
import { formatRegionCodes } from "@/util/regions";
import { useRouter } from "expo-router";
import { Alert } from "react-native";
import { Text } from "tamagui";

interface UseJoinDetailParams {
    roomId: number;
}

export function useJoinDetail({ roomId }: UseJoinDetailParams) {
    const { user } = useAuth();
    const router = useRouter();
    const { data: room } = useRoomByRoomId(roomId);
    const { categories } = useCategories();
    const { show: showConfirmModal } = useConfirmModalStore();

    // 멤버 목록
    const members = room?.room_member || [];

    // 카테고리 이름 찾기
    const category = categories?.find(
        (cat: any) => cat.id === room?.category_id
    );
    const categoryName = category
        ? category.second_depth
            ? `${category.first_depth} • ${category.second_depth}`
            : category.first_depth || category.name || ""
        : "";

    // 지역 이름 변환
    const location = room?.region_code
        ? formatRegionCodes([room.region_code])
        : "";

    // 모집 상태
    const currentMembers = room?.member_count || 0;
    const recruitmentStatus = `${currentMembers}/${room?.max_members || 0}`;
    const isRecruiting = currentMembers < (room?.max_members || 0);

    // 현재 사용자의 room_member id 찾기
    const currentUserRoomMember = members.find(
        (member: any) => member.member?.id === user?.id
    );
    const currentUserRoomMemberId = currentUserRoomMember?.id;

    // 가입하기
    const { handleJoinRoom: joinRoomMutate, isPending: isJoinPending } =
        useJoinRoomAction({
            roomId,
            memberId: user?.id || 0,
        });

    const handleJoinRoom = () => {
        if (!user?.id) {
            Alert.alert("오류", "로그인이 필요합니다.");
            return;
        }

        if (!isRecruiting) {
            Alert.alert("알림", "모집이 마감되었습니다.");
            return;
        }

        joinRoomMutate();
    };

    // 나가기
    const { handleLeaveRoom: leaveRoomMutate } = useLeaveRoomAction({
        roomId,
        roomMemberId: currentUserRoomMemberId || 0,
        onSuccess: () => {
            router.back();
        },
    });

    const handleLeaveRoom = () => {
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
                leaveRoomMutate();
            },
        });
    };

    // 게시글 작성
    const handleCreatePost = () => {
        router.push(`/(tabs)/join/${roomId}/post/create` as any);
    };

    return {
        room,
        members,
        categoryName,
        location,
        recruitmentStatus,
        isRecruiting,
        handleJoinRoom,
        handleLeaveRoom,
        handleCreatePost,
        isJoinPending,
    };
}
