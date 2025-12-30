import {
    Button,
    PortalModal,
    SegmentedPanel,
    SegmentedTabBar,
} from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import { JoinDetailMenuModal } from "@/feature/join/components";
import { useCategories } from "@/hooks/common";
import { JoinBoardPanel, JoinHomePanel } from "@/sections/join";
import { RoomService } from "@/service/room/roomService";
import { formatRegionCodes } from "@/util/regions";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function JoinDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string }>();
    const { categories } = useCategories();
    const { user } = useAuth();
    const [room, setRoom] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showMenu, setShowMenu] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [activeTab, setActiveTab] = useState<"home" | "board">("home");

    const roomId = params.id ? parseInt(params.id, 10) : null;
    const isOperator = room?.member_id === user?.id;

    useEffect(() => {
        if (!roomId) {
            setError("방 ID가 없습니다.");
            setLoading(false);
            return;
        }

        const fetchRoom = async () => {
            try {
                setLoading(true);
                const roomService = new RoomService();
                const data = await roomService.getRoomByRoomId(roomId);
                if (data && data.length > 0) {
                    setRoom(data[0]);
                } else {
                    setError("방을 찾을 수 없습니다.");
                }
            } catch (err: any) {
                setError(
                    err.message || "방 정보를 불러오는 중 오류가 발생했습니다."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchRoom();
    }, [roomId]);

    if (loading) {
        return (
            <View style={styles.container}>
                <CustomHeader onBackPress={() => router.back()} />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={Colors.primary[300]}
                    />
                </View>
            </View>
        );
    }

    if (error || !room) {
        return (
            <View style={styles.container}>
                <CustomHeader onBackPress={() => router.back()} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        {error || "방을 찾을 수 없습니다."}
                    </Text>
                </View>
            </View>
        );
    }

    // 카테고리 이름 찾기
    const category = categories?.find((cat) => cat.id === room.category_id);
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

    // 멤버 목록
    const members = room.room_member || [];

    return (
        <View style={styles.container}>
            <CustomHeader
                onBackPress={() => router.back()}
                onMenuPress={isOperator ? () => setShowMenu(true) : undefined}
            />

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
            <JoinDetailMenuModal
                visible={showMenu}
                roomId={roomId}
                onClose={() => setShowMenu(false)}
                onEdit={() => {
                    // TODO: 쪼인 수정 페이지로 이동
                }}
                onMemberManagement={() => {
                    router.push(`/join/${roomId}/members`);
                }}
                onDelete={() => {
                    setShowDeleteModal(true);
                }}
            />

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

            <SegmentedPanel value="board" active={activeTab}>
                <JoinBoardPanel />
            </SegmentedPanel>

            {/* 삭제 확인 모달 */}
            <DeleteConfirmModal
                visible={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={async () => {
                    try {
                        const roomService = new RoomService();
                        await roomService.deleteRoomByRoomId(roomId!);
                        setShowDeleteModal(false);
                        router.back();
                    } catch (err: any) {
                        Alert.alert(
                            "오류",
                            err.message || "쪼인 삭제 중 오류가 발생했습니다."
                        );
                    }
                }}
            />
        </View>
    );
}

// 커스텀 헤더 컴포넌트
function CustomHeader({
    onBackPress,
    onMenuPress,
}: {
    onBackPress: () => void;
    onMenuPress?: () => void;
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
            {onMenuPress && (
                <Pressable onPress={onMenuPress} style={styles.menuButton}>
                    <MaterialIcons
                        name="more-vert"
                        size={24}
                        color={Colors.extra[600]}
                    />
                </Pressable>
            )}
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
    tabs: {
        backgroundColor: Colors.white,
    },
});

// 삭제 확인 모달 컴포넌트
interface DeleteConfirmModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

function DeleteConfirmModal({
    visible,
    onClose,
    onConfirm,
}: DeleteConfirmModalProps) {
    return (
        <PortalModal
            visible={visible}
            onRequestClose={onClose}
            title="쪼인 삭제"
            showHeader={true}
        >
            <View style={deleteModalStyles.container}>
                <Text style={deleteModalStyles.message}>
                    정말 쪼인을 삭제하시겠어요?{"\n"}
                    삭제된 쪼인은 복구할 수 없어요.
                </Text>
                <View style={deleteModalStyles.buttonContainer}>
                    <View style={deleteModalStyles.cancelButton}>
                        <Button
                            title="취소"
                            onPress={onClose}
                            variant="line"
                            color="extra"
                            size="large"
                        />
                    </View>
                    <View style={deleteModalStyles.deleteButton}>
                        <Button
                            title="삭제"
                            onPress={onConfirm}
                            variant="fill"
                            color="primary"
                            size="large"
                        />
                    </View>
                </View>
            </View>
        </PortalModal>
    );
}

const deleteModalStyles = StyleSheet.create({
    container: {
        flex: 1,
        padding: Spacing.lg,
        justifyContent: "space-between",
    },
    message: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
        textAlign: "center",
        marginTop: 40,
        lineHeight: 24,
    },
    buttonContainer: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 20,
    },
    cancelButton: {
        flex: 1,
    },
    deleteButton: {
        flex: 1,
    },
});
