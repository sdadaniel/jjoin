import { Avatar, Button } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import { RoomService } from "@/service/room/roomService";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function MemberManagementScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string }>();
    const { user } = useAuth();
    const [room, setRoom] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showMenu, setShowMenu] = useState(false);

    const roomId = params.id ? parseInt(params.id, 10) : null;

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

    // 멤버 목록
    const members = room.room_member || [];
    const isOperator = room.member_id === user?.id;

    // 강제 탈퇴 처리
    const handleForceExit = async (memberId: number) => {
        Alert.alert("강제 탈퇴", "정말 이 멤버를 강제 탈퇴시키시겠어요?", [
            { text: "취소", style: "cancel" },
            {
                text: "탈퇴",
                style: "destructive",
                onPress: async () => {
                    try {
                        const roomService = new RoomService();
                        await roomService.deleteMemberByRoomMemberId({
                            id: memberId,
                            reason: "운영자에 의한 강제 탈퇴",
                            treat_member_id: user?.id,
                        });
                        // 데이터 다시 불러오기
                        const data = await roomService.getRoomByRoomId(roomId!);
                        if (data && data.length > 0) {
                            setRoom(data[0]);
                        }
                    } catch (err: any) {
                        Alert.alert(
                            "오류",
                            err.message || "탈퇴 처리 중 오류가 발생했습니다."
                        );
                    }
                },
            },
        ]);
    };

    // 운영자 양도 처리
    const handleTransferOperator = async (memberId: number) => {
        Alert.alert(
            "운영자 양도",
            "정말 이 멤버에게 운영자 권한을 양도하시겠어요?",
            [
                { text: "취소", style: "cancel" },
                {
                    text: "양도",
                    onPress: async () => {
                        try {
                            const roomService = new RoomService();
                            await roomService.transRoom({
                                giverId: user?.id,
                                takerId: memberId,
                            });
                            // 데이터 다시 불러오기
                            const data = await roomService.getRoomByRoomId(
                                roomId!
                            );
                            if (data && data.length > 0) {
                                setRoom(data[0]);
                            }
                        } catch (err: any) {
                            Alert.alert(
                                "오류",
                                err.message ||
                                    "운영자 양도 중 오류가 발생했습니다."
                            );
                        }
                    },
                },
            ]
        );
    };

    // 탈퇴 해제 처리
    const handleUnblock = async (memberId: number) => {
        try {
            const roomService = new RoomService();
            // terminated_at을 null로 업데이트
            await roomService.updateMemberByRoomMemberId({
                id: memberId,
                type: "NORMAL",
                reason: null,
                treat_member_id: user?.id,
            });
            // 데이터 다시 불러오기
            const data = await roomService.getRoomByRoomId(roomId!);
            if (data && data.length > 0) {
                setRoom(data[0]);
            }
        } catch (err: any) {
            Alert.alert(
                "오류",
                err.message || "탈퇴 해제 중 오류가 발생했습니다."
            );
        }
    };

    return (
        <View style={styles.container}>
            <CustomHeader
                onBackPress={() => router.back()}
                onMenuPress={isOperator ? () => setShowMenu(true) : undefined}
            />

            {/* 더보기 메뉴 */}
            {showMenu && (
                <Modal
                    transparent
                    visible={showMenu}
                    animationType="fade"
                    onRequestClose={() => setShowMenu(false)}
                >
                    <Pressable
                        style={styles.menuOverlay}
                        onPress={() => setShowMenu(false)}
                    >
                        <View style={styles.menuContainer}>
                            {/* 메뉴 항목들은 필요에 따라 추가 */}
                        </View>
                    </Pressable>
                </Modal>
            )}

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.content}>
                    <Text style={styles.sectionTitle}>
                        쪼인 멤버 ({members.length}명)
                    </Text>

                    <View style={styles.memberList}>
                        {members.map((member: any) => {
                            const memberData = member.member || {};
                            const isAdmin = member.type === "ADMIN";
                            const isTerminated = !!member.terminated_at;
                            const hasIntroduction =
                                memberData.introduction &&
                                memberData.introduction.trim().length > 0;

                            return (
                                <View key={member.id} style={styles.memberItem}>
                                    <Avatar
                                        imageUri={memberData.file_url?.[0]}
                                        size="medium"
                                    />
                                    <View style={styles.memberInfo}>
                                        <View style={styles.memberHeader}>
                                            <Text style={styles.memberName}>
                                                {memberData.nickname ||
                                                    "이름 없음"}
                                            </Text>
                                            {isAdmin && (
                                                <View
                                                    style={styles.operatorBadge}
                                                >
                                                    <Text
                                                        style={
                                                            styles.operatorText
                                                        }
                                                    >
                                                        운영자
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text
                                            style={styles.memberIntroduction}
                                            numberOfLines={2}
                                        >
                                            {hasIntroduction
                                                ? memberData.introduction
                                                : `${
                                                      memberData.nickname ||
                                                      "이름 없음"
                                                  }님 자기소개를 작성해주세요.`}
                                        </Text>

                                        {/* 버튼 영역 */}
                                        {isOperator && !isAdmin && (
                                            <View
                                                style={styles.buttonContainer}
                                            >
                                                {isTerminated ? (
                                                    <View
                                                        style={
                                                            styles.singleButton
                                                        }
                                                    >
                                                        <Button
                                                            title="탈퇴해제"
                                                            onPress={() =>
                                                                handleUnblock(
                                                                    member.id
                                                                )
                                                            }
                                                            variant="fill"
                                                            color="extra"
                                                            size="small"
                                                        />
                                                    </View>
                                                ) : (
                                                    <>
                                                        <View
                                                            style={
                                                                styles.button
                                                            }
                                                        >
                                                            <Button
                                                                title="강제탈퇴"
                                                                onPress={() =>
                                                                    handleForceExit(
                                                                        member.id
                                                                    )
                                                                }
                                                                variant="line"
                                                                color="extra"
                                                                size="small"
                                                            />
                                                        </View>
                                                        <View
                                                            style={
                                                                styles.button
                                                            }
                                                        >
                                                            <Button
                                                                title="운영자 양도"
                                                                onPress={() =>
                                                                    handleTransferOperator(
                                                                        member.id
                                                                    )
                                                                }
                                                                variant="line"
                                                                color="extra"
                                                                size="small"
                                                            />
                                                        </View>
                                                    </>
                                                )}
                                            </View>
                                        )}
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>
            </ScrollView>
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
            <Text style={styles.headerTitle}>멤버 관리</Text>
            {onMenuPress ? (
                <Pressable onPress={onMenuPress} style={styles.menuButton}>
                    <MaterialIcons
                        name="more-vert"
                        size={24}
                        color={Colors.extra[600]}
                    />
                </Pressable>
            ) : (
                <View style={styles.menuButton} />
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
    headerTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        textAlign: "center",
    },
    menuButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    menuOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.3)",
    },
    menuContainer: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        width: 193,
        marginTop: 108,
        marginRight: 20,
        alignSelf: "flex-end",
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    content: {
        paddingTop: 24,
        paddingBottom: 40,
        paddingHorizontal: 20,
        gap: 20,
    },
    sectionTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[600],
    },
    memberList: {
        gap: 24,
    },
    memberItem: {
        flexDirection: "row",
        gap: 16,
        alignItems: "flex-start",
    },
    memberInfo: {
        flex: 1,
        gap: 12,
    },
    memberHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    memberName: {
        ...Typography.subtitleMedium,
        color: Colors.extra[600],
    },
    operatorBadge: {
        backgroundColor: Colors.extra[100],
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    operatorText: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    memberIntroduction: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
        lineHeight: 22,
    },
    buttonContainer: {
        flexDirection: "row",
        gap: 8,
        alignItems: "flex-start",
    },
    button: {
        flex: 0,
    },
    singleButton: {
        flex: 0,
    },
});
