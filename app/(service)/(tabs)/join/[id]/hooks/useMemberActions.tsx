import { Colors, Typography } from "@/constants/designTokens";
import {
    useDeleteMemberByRoomMemberId,
    useTransRoom,
    useUpdateMemberByRoomMemberId,
} from "@/hooks/mutations/room";
import { useConfirmModalStore } from "@/store";
import React from "react";
import { Alert, StyleSheet, Text } from "react-native";

interface UseMemberActionsParams {
    roomId: number;
    userId?: number | null;
}

export function useMemberActions({ roomId, userId }: UseMemberActionsParams) {
    const showConfirmModal = useConfirmModalStore((state) => state.show);
    const deleteMemberMutation = useDeleteMemberByRoomMemberId();
    const transRoomMutation = useTransRoom();
    const updateMemberMutation = useUpdateMemberByRoomMemberId();

    const showErrorModal = (message: string) => {
        Alert.alert(message);
    };

    const handleForceExit = (memberId: number, memberNickname: string) => {
        showConfirmModal({
            content: (
                <Text style={styles.modalContent}>
                    <Text style={styles.modalContentBold}>
                        [{memberNickname}]
                    </Text>
                    님을 강제탈퇴 하시겠어요?
                </Text>
            ),
            leftText: "닫기",
            rightText: "강제 탈퇴하기",
            leftVariant: "line",
            rightVariant: "fill",
            leftColor: "extra",
            rightColor: "primary",
            leftButtonFlex: 0,
            rightButtonFlex: 1,
            onRightPress: async () => {
                try {
                    await deleteMemberMutation.mutateAsync({
                        id: memberId, // room_member의 id
                        reason: "운영자에 의한 강제 탈퇴",
                        roomId,
                    });
                } catch (err: any) {
                    showErrorModal(
                        err?.message || "탈퇴 처리 중 오류가 발생했습니다."
                    );
                    console.error(err);
                }
            },
        });
    };

    const handleTransferOperator = (
        memberId: number,
        memberNickname: string
    ) => {
        showConfirmModal({
            content: (
                <Text style={styles.modalContent}>
                    <Text style={styles.modalContentBold}>
                        [{memberNickname}]
                    </Text>
                    님에게 운영자를 양도하시겠어요?
                </Text>
            ),
            leftText: "닫기",
            rightText: "운영자 양도하기",
            leftVariant: "line",
            rightVariant: "fill",
            leftColor: "extra",
            rightColor: "primary",
            leftButtonFlex: 0,
            rightButtonFlex: 1,
            onRightPress: async () => {
                try {
                    await transRoomMutation.mutateAsync({
                        giverId: userId,
                        takerId: memberId,
                        roomId,
                    });
                } catch (err: any) {
                    showErrorModal(
                        err?.message || "운영자 양도 중 오류가 발생했습니다."
                    );
                }
            },
        });
    };

    const handleUnblock = (memberId: number, memberNickname: string) => {
        showConfirmModal({
            content: (
                <Text style={styles.modalContent}>
                    <Text style={styles.modalContentBold}>
                        [{memberNickname}]
                    </Text>
                    님의 강제탈퇴를 해제하시겠어요?
                </Text>
            ),
            leftText: "닫기",
            rightText: "탈퇴 해제하기",
            leftVariant: "line",
            rightVariant: "fill",
            leftColor: "extra",
            rightColor: "primary",
            leftButtonFlex: 0,
            rightButtonFlex: 1,
            onRightPress: async () => {
                try {
                    await updateMemberMutation.mutateAsync({
                        id: memberId,
                        type: "NORMAL",
                        reason: null,
                        treat_member_id: userId,
                        roomId,
                    });
                } catch (err: any) {
                    showErrorModal(
                        err?.message || "탈퇴 해제 중 오류가 발생했습니다."
                    );
                }
            },
        });
    };

    return {
        handleForceExit,
        handleTransferOperator,
        handleUnblock,
    };
}

const styles = StyleSheet.create({
    modalContent: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        lineHeight: 24,
        textAlign: "left",
    },
    modalContentBold: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        fontWeight: "600",
    },
});
