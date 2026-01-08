/**
 * 쪼인 상세 데이터 및 액션 훅
 */

import { Colors, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import { useCategories } from "@/hooks/common";
import { useJoinRoom, useLeaveRoom } from "@/hooks/mutations/room";
import { useRoomByRoomId } from "@/hooks/queries/room";
import { useConfirmModalStore } from "@/store";
import { formatRegionCodes } from "@/util/regions";
import { useRouter } from "expo-router";
import { Alert, Image, StyleSheet, View } from "react-native";
import { SvgUri } from "react-native-svg";
import { Text, YStack } from "tamagui";

interface UseJoinDetailParams {
    roomId: number;
}

export function useJoinDetail({ roomId }: UseJoinDetailParams) {
    const { user } = useAuth();
    const router = useRouter();
    const { data: room } = useRoomByRoomId({ roomId });

    const { categories } = useCategories();
    const { show: showConfirmModal } = useConfirmModalStore();

    // 멤버 목록
    const members = room?.members || [];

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
    const currentUserRoomMemberId = currentUserRoomMember?.member_id;

    // 가입하기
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
                    showConfirmModal({
                        content: (
                            <View style={{ padding: 20 }}>
                                <YStack
                                    style={{
                                        alignItems: "center",
                                    }}
                                    gap="$5"
                                >
                                    <CheckIcon />
                                    <Text
                                        style={[
                                            successModalStyles.message,
                                            Typography.subtitleLarge,
                                        ]}
                                    >
                                        쪼인 가입이 완료되었어요!
                                    </Text>
                                </YStack>
                            </View>
                        ),
                        leftText: "첫 게시글 작성하기",
                        rightText: "닫기",
                        leftVariant: "fill",
                        rightVariant: "line",
                        leftColor: "primary",
                        rightColor: "extra",
                        rightButtonFlex: 1,
                        leftButtonFlex: 2,
                        onLeftPress: () => {
                            router.push(`/join/${roomId}/post/create` as any);
                        },
                    });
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

    const isJoinPending = joinRoomMutation.isPending;

    // 나가기
    const leaveRoomMutation = useLeaveRoom();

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
            leftText: "조인 탈퇴",
            rightText: "유지하기",
            leftVariant: "line",
            rightVariant: "fill",
            onLeftPress: () => {
                leaveRoomMutation.mutate({
                    room_member_id: currentUserRoomMemberId,
                    room_id: roomId,
                });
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

// 체크 아이콘 컴포넌트
const checkIconAsset = require("@/assets/icons/check.svg");
const checkIconUri = Image.resolveAssetSource(checkIconAsset)?.uri;

function CheckIcon() {
    if (!checkIconUri) {
        return null;
    }
    return <SvgUri uri={checkIconUri} width={36} height={36} />;
}

const successModalStyles = StyleSheet.create({
    message: {
        color: Colors.extra[700],
        textAlign: "center",
    },
});
