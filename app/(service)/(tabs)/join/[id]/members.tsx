import { Button } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { useAuth } from "@/context";
import MemberItem from "@/feature/member/components/MemberItem";
import { useRoomByRoomId } from "@/hooks/queries/room/useRoomByRoomId";
import { RoomMember } from "@/service/room/roomService";
import { useLoadingStore } from "@/store";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Spacer, XStack } from "tamagui";
import { useMemberActions } from "./hooks/useMemberActions";

export default function MemberManagementScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string }>();
    const roomId = params.id ? parseInt(params.id, 10) : null;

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
            <CustomHeader onBackPress={() => router.back()} />
            <MemberManagementContent roomId={roomId} />
        </View>
    );
}

function MemberManagementContent({ roomId }: { roomId: number }) {
    const { user } = useAuth();
    const [showMenu, setShowMenu] = useState(false);
    const setLoading = useLoadingStore((state) => state.setLoading);

    const { handleForceExit, handleTransferOperator, handleUnblock } =
        useMemberActions({
            roomId,
            userId: user?.id,
        });

    const {
        data: room,
        error,
        isLoading,
        isFetching,
    } = useRoomByRoomId({ roomId, includeBanned: true });

    // 로딩 상태를 전역 store에 동기화
    useEffect(() => {
        setLoading(isLoading || isFetching);
        // cleanup: 컴포넌트 unmount 시 로딩 상태 해제
        return () => {
            setLoading(false);
        };
    }, [isLoading, isFetching, setLoading]);

    if (error || !room) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>
                    {error?.message || "방을 찾을 수 없습니다."}
                </Text>
            </View>
        );
    }

    // 멤버 목록
    const members = room.members || [];

    const isOperator = room.member_id === user?.id;

    return (
        <>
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
                        {members.map((member: RoomMember) => {
                            const isAdmin = member.type === "ADMIN";
                            const isBanned = member.type === "BANNED";

                            const renderMemberActions = () => {
                                if (!isOperator || isAdmin) return null;

                                const memberData = member.member;
                                const memberNickname = memberData.nickname;

                                if (isBanned) {
                                    return (
                                        <XStack>
                                            <View style={styles.singleButton}>
                                                <Button
                                                    title="탈퇴해제"
                                                    onPress={() =>
                                                        handleUnblock({
                                                            memberId:
                                                                member.member_id,
                                                            memberNickname,
                                                        })
                                                    }
                                                    variant="fill"
                                                    color="extra"
                                                    size="small"
                                                />
                                            </View>
                                        </XStack>
                                    );
                                }

                                return (
                                    <XStack gap="$2">
                                        <View style={styles.button}>
                                            <Button
                                                title="강제탈퇴"
                                                onPress={() =>
                                                    handleForceExit({
                                                        memberNickname,
                                                        id: member.member_id,
                                                    })
                                                }
                                                variant="line"
                                                color="extra"
                                                size="small"
                                            />
                                        </View>
                                        <View style={styles.button}>
                                            <Button
                                                title="운영자 양도"
                                                onPress={() =>
                                                    handleTransferOperator({
                                                        memberId:
                                                            member.member_id,
                                                        memberNickname,
                                                    })
                                                }
                                                variant="line"
                                                color="extra"
                                                size="small"
                                            />
                                        </View>
                                    </XStack>
                                );
                            };

                            return (
                                <MemberItem
                                    key={`${member.room_id}-${member.member_id}`}
                                    member={member}
                                    showIntroductionPlaceholder={true}
                                >
                                    {/* 버튼 영역 */}
                                    <Spacer size={4} />
                                    {renderMemberActions()}
                                </MemberItem>
                            );
                        })}
                    </View>
                </View>
            </ScrollView>
        </>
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
    buttonContainer: {
        flexDirection: "row",
        gap: 8,
        alignItems: "flex-start",
        marginTop: 4,
    },
    button: {
        minWidth: 80,
    },
    singleButton: {
        minWidth: 80,
    },
});
