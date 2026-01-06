import { Button, FAB, SegmentedPanel, SegmentedTabBar } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import {
    JoinDetailHeader,
    JoinDetailMenuButton,
    MenuModal,
} from "@/feature/join/components";
import {
    useDeleteRoomAction,
    useJoinDetail,
    useJoinDetailMenu,
    useJoinDetailTab,
} from "@/feature/join/hooks";
import { useUserRole } from "@/hooks/common";
import { JoinBoardPanel, JoinHomePanel } from "@/sections/join";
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
            confirmText: "쪼인 삭제",
            cancelText: "유지하기",
            confirmVariant: "line",
            cancelVariant: "fill",
            onConfirm: handleDeleteRoom,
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

// Suspense 내부에서 사용할 컴포넌트
function JoinDetailContent({
    roomId,
    activeTab,
    setActiveTab,
    showMenu,
    setShowMenu,
    handleDeleteRoom,
    userRole,
}: {
    roomId: number;
    activeTab: "home" | "board";
    setActiveTab: (tab: "home" | "board") => void;
    showMenu: boolean;
    setShowMenu: (show: boolean) => void;
    handleDeleteRoom: () => void;
    userRole: any;
}) {
    const router = useRouter();
    const {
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
    } = useJoinDetail({ roomId });

    // 메뉴 항목 생성
    const menuItems = useJoinDetailMenu({
        userRole,
        roomId,
        onEdit: () => router.push(`/(tabs)/join/${roomId}/edit` as any),
        onManageMembers: () =>
            router.push(`/(tabs)/join/${roomId}/members` as any),
        onDelete: handleDeleteRoom,
        onLeave: handleLeaveRoom,
    });

    return (
        <>
            {/* 탭 */}
            <View style={styles.tabs}>
                <SegmentedTabBar
                    tabs={[
                        { key: "home", label: "쪼인 홈" },
                        { key: "board", label: "게시판" },
                    ]}
                    activeKey={activeTab}
                    onTabPress={(key) => setActiveTab(key as "home" | "board")}
                />
            </View>

            {/* 더보기 메뉴 */}
            <MenuModal
                visible={showMenu}
                onClose={() => setShowMenu(false)}
                menuItems={menuItems}
            />

            {/* 쪼인 홈 */}
            <SegmentedPanel value="home" active={activeTab}>
                <JoinHomePanel
                    room={room}
                    categoryName={categoryName}
                    location={location}
                    recruitmentStatus={recruitmentStatus}
                    isRecruiting={isRecruiting}
                    members={members}
                />
            </SegmentedPanel>

            {/* 게시판 */}
            <SegmentedPanel value="board" active={activeTab}>
                <JoinBoardPanel roomId={roomId} />
            </SegmentedPanel>

            <FAB
                label="게시글 작성"
                onPress={handleCreatePost}
                visible={activeTab === "board" && userRole !== "NON_MEMBER"}
            />

            {/* 쪼인 가입하기 버튼 - 멤버가 아니고 홈 탭일 때만 표시 */}
            {userRole === "NON_MEMBER" && activeTab === "home" && (
                <View style={styles.joinButtonContainer}>
                    <Button
                        title="쪼인 가입하기"
                        onPress={handleJoinRoom}
                        variant="fill"
                        color="primary"
                        size="large"
                        disabled={!isRecruiting || isJoinPending}
                        loading={isJoinPending}
                    />
                </View>
            )}
        </>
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
    tabs: {
        backgroundColor: Colors.white,
    },
    joinButtonContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.lg,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
});
