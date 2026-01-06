import {
    Button,
    FAB,
    SegmentedPanel,
    SegmentedTabBar,
} from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import { MenuModal } from "@/feature/join/components";
import { useCategories, useUserRole, type UserRole } from "@/hooks/common";
import {
    useDeleteRoom,
    useJoinRoom,
    useLeaveRoom,
} from "@/hooks/mutations/room";
import { useRoomByRoomId } from "@/hooks/queries/room";
import { JoinBoardPanel, JoinHomePanel } from "@/sections/join";
import { useConfirmModalStore } from "@/store";
import { formatRegionCodes } from "@/util/regions";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    StyleSheet,
    View,
} from "react-native";
import { Text } from "tamagui";

// 메뉴 항목 타입
interface MenuItem {
    label: string;
    onPress: () => void;
}

export default function JoinDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string; tab?: string }>();
    const { categories } = useCategories();
    const { user } = useAuth();
    const [showMenu, setShowMenu] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // 쿼리 파라미터에서 tab을 읽어서 초기 탭 설정
    const initialTab = (params.tab === "board" ? "board" : "home") as
        | "home"
        | "board";
    const [activeTab, setActiveTab] = useState<"home" | "board">(initialTab);

    const roomId = params.id ? parseInt(params.id, 10) : null;
    const userRole = useUserRole(roomId);

    // 쿼리 파라미터의 tab이 변경되면 탭 업데이트
    useEffect(() => {
        if (params.tab === "board") {
            setActiveTab("board");
        } else if (params.tab === "home" || !params.tab) {
            setActiveTab("home");
        }
    }, [params.tab]);

    const deleteRoomMutation = useDeleteRoom();
    const handleDeleteRoom = async () => {
        if (!roomId) return;

        deleteRoomMutation.mutate(roomId, {
            onSuccess: () => {
                setShowDeleteModal(false);
                router.back();
            },
            onError: (err: Error) => {
                Alert.alert(
                    "오류",
                    err.message || "쪼인 삭제 중 오류가 발생했습니다."
                );
            },
        });
    };

    // roomId가 null이면 조기 반환
    if (!roomId) {
        return (
            <View style={styles.container}>
                <CustomHeader onBackPress={() => router.back()} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>방 ID가 없습니다.</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <CustomHeader
                onBackPress={() => router.back()}
                menuButton={
                    activeTab === "home" &&
                    (userRole === "OPERATOR" || userRole === "MEMBER") ? (
                        <MenuButton setShowMenu={setShowMenu} />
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
                    user={user}
                    categories={categories}
                    showMenu={showMenu}
                    setShowMenu={setShowMenu}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    showDeleteModal={showDeleteModal}
                    setShowDeleteModal={setShowDeleteModal}
                    handleDeleteRoom={handleDeleteRoom}
                    router={router}
                    userRole={userRole}
                />
            </Suspense>
        </View>
    );
}

// Suspense 내부에서 사용할 컴포넌트
function JoinDetailContent({
    roomId,
    user,
    categories,
    showMenu,
    setShowMenu,
    activeTab,
    setActiveTab,
    showDeleteModal,
    setShowDeleteModal,
    handleDeleteRoom,
    router,
    userRole,
}: {
    roomId: number;
    user: any;
    categories: any;
    showMenu: boolean;
    setShowMenu: (show: boolean) => void;
    activeTab: "home" | "board";
    setActiveTab: (tab: "home" | "board") => void;
    showDeleteModal: boolean;
    setShowDeleteModal: (show: boolean) => void;
    handleDeleteRoom: () => void;
    router: any;
    userRole: UserRole;
}) {
    const { data: room } = useRoomByRoomId(roomId);

    // 멤버 목록
    const members = room?.room_member || [];

    // 카테고리 이름 찾기
    const category = categories?.find(
        (cat: any) => cat.id === room.category_id
    );
    const categoryName = category
        ? category.second_depth
            ? `${category.first_depth} • ${category.second_depth}`
            : category.first_depth || category.name || ""
        : "";

    // 지역 이름 변환
    const location = formatRegionCodes([room.region_code]);

    // 모집 상태
    const currentMembers = room.member_count || 0;
    const recruitmentStatus = `${currentMembers}/${room.max_members}`;
    const isRecruiting = currentMembers < room.max_members;

    const joinRoomMutation = useJoinRoom();
    const leaveRoomMutation = useLeaveRoom();
    const { show: showConfirmModal } = useConfirmModalStore();

    const handleCreatePost = () => {
        router.push(`/(tabs)/join/${roomId}/post/create` as any);
    };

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
                    Alert.alert("성공", "쪼인에 가입되었습니다.");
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

    // 역할별 메뉴 항목 정의
    const getMenuItemsByRole = (role: UserRole): MenuItem[] => {
        switch (role) {
            case "OPERATOR":
                return [
                    {
                        label: "쪼인 수정",
                        onPress: () => {
                            router.push(`/(tabs)/join/${roomId}/edit`);
                        },
                    },
                    {
                        label: "멤버 관리",
                        onPress: () => {
                            router.push(`/(tabs)/join/${roomId}/members`);
                        },
                    },
                    {
                        label: "쪼인 삭제",
                        onPress: () => {
                            setShowDeleteModal(true);
                        },
                    },
                ];
            case "MEMBER":
                return [
                    {
                        label: "쪼인 나가기",
                        onPress: () => {
                            // 현재 사용자의 room_member id 찾기
                            const currentUserRoomMember = members.find(
                                (member: any) => member.member?.id === user?.id
                            );
                            const currentUserRoomMemberId =
                                currentUserRoomMember?.id;

                            if (!currentUserRoomMemberId || !roomId) {
                                Alert.alert(
                                    "오류",
                                    "쪼인 나가기 정보를 찾을 수 없습니다."
                                );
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
                                            room_member_id:
                                                currentUserRoomMemberId,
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
                        },
                    },
                ];
            case "NON_MEMBER":
                return [
                    {
                        label: "쪼인 가입하기",
                        onPress: handleJoinRoom,
                    },
                ];
        }
    };

    const menuItems = getMenuItemsByRole(userRole);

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
                    showDeleteModal={showDeleteModal}
                    onCloseDeleteModal={() => setShowDeleteModal(false)}
                    onConfirmDelete={handleDeleteRoom}
                />
            </SegmentedPanel>

            {/* 게시판*/}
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
                        disabled={!isRecruiting || joinRoomMutation.isPending}
                        loading={joinRoomMutation.isPending}
                    />
                </View>
            )}
        </>
    );
}

// 커스텀 헤더 컴포넌트
function CustomHeader({
    onBackPress,
    menuButton,
}: {
    onBackPress: () => void;
    menuButton?: React.ReactNode;
}) {
    return (
        <View style={styles.header}>
            <Pressable onPress={onBackPress} style={styles.backButton}>
                <MaterialIcons
                    name="arrow-back-ios"
                    size={24}
                    color={Colors.extra[700]}
                />
            </Pressable>
            {menuButton && <View style={styles.menuButton}>{menuButton}</View>}
        </View>
    );
}

// 메뉴 버튼 컴포넌트
function MenuButton({ setShowMenu }: { setShowMenu: (show: boolean) => void }) {
    return (
        <Pressable
            onPress={() => setShowMenu(true)}
            style={styles.menuButtonInner}
        >
            <MaterialIcons
                name="more-vert"
                size={24}
                color={Colors.extra[600]}
            />
        </Pressable>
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
    header: {
        height: 54,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        backgroundColor: Colors.white,
    },
    backButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    menuButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    menuButtonInner: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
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
