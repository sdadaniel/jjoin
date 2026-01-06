import { Button, FAB, SegmentedPanel, SegmentedTabBar } from "@/components/ui";
import { Colors, Spacing } from "@/constants/designTokens";
import { MenuModal } from "@/feature/join/components";
import { useJoinDetail, useJoinDetailMenu } from "@/feature/join/hooks";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import JoinBoardPanel from "./JoinBoardPanel";
import JoinHomePanel from "./JoinHomePanel";

export function JoinDetailContent({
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
