import { Colors, Typography } from "@/constants/designTokens";
import {
    JoinDetailHeader,
    JoinDetailMenuButton,
} from "@/feature/join/components";
import { useDeleteRoomAction, useJoinDetailTab } from "@/feature/join/hooks";
import { useUserRole } from "@/hooks/common";
import { JoinDetailContent } from "@/sections/join/JoinDetailContent";
import { useConfirmModalStore } from "@/store";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Text } from "tamagui";

export default function JoinDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string; tab?: string }>();
    const [showMenu, setShowMenu] = useState(false);
    const { show: showConfirmModal } = useConfirmModalStore();

    const roomId = params.id ? parseInt(params.id, 10) : null;
    const userRole = useUserRole(roomId);
    const { activeTab, setActiveTab } = useJoinDetailTab();

    const { handleDeleteRoom } = useDeleteRoomAction({
        roomId: roomId || 0,
        onSuccess: () => {
            router.back();
        },
    });

    const handleDeleteRoomClick = () => {
        showConfirmModal({
            content: (
                <Text style={[Typography.subtitleLarge]}>
                    모든 게시판 글이 삭제되요.{"\n"}가입한 멤버들과 다시 모일 수
                    없어요.
                </Text>
            ),
            leftText: "쪼인 삭제",
            rightText: "유지하기",
            leftVariant: "line",
            rightVariant: "fill",
            onLeftPress: handleDeleteRoom,
        });
    };

    const showMenuButton =
        ["OPERATOR", "MEMBER"].includes(userRole) && activeTab === "home";

    // roomId가 null이면 조기 반환
    if (!roomId) {
        return (
            <View style={styles.container}>
                <JoinDetailHeader onBackPress={() => router.back()} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>방 ID가 없습니다.</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <JoinDetailHeader
                onBackPress={() => router.back()}
                menuButton={
                    showMenuButton ? (
                        <JoinDetailMenuButton
                            onPress={() => setShowMenu(true)}
                        />
                    ) : null
                }
            />

            <Suspense
                fallback={
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator
                            size="large"
                            color={Colors.primary[300]}
                        />
                    </View>
                }
            >
                <JoinDetailContent
                    roomId={roomId}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    showMenu={showMenu}
                    setShowMenu={setShowMenu}
                    handleDeleteRoom={handleDeleteRoomClick}
                    userRole={userRole}
                />
            </Suspense>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    errorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    errorText: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
    },
});
