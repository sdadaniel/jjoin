/**
 * 쪼인 상세 페이지 더보기 메뉴 모달
 */

import { Colors, Typography } from "@/constants/designTokens";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

export interface JoinDetailMenuModalProps {
    visible: boolean;
    roomId: number | null;
    onClose: () => void;
    onEdit?: () => void;
    onMemberManagement?: () => void;
    onDelete?: () => void;
}

export function JoinDetailMenuModal({
    visible,
    onClose,
    onEdit,
    onMemberManagement,
    onDelete,
}: JoinDetailMenuModalProps) {
    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.menuOverlay} onPress={onClose}>
                <View style={styles.menuContainer}>
                    {onEdit && (
                        <Pressable
                            style={styles.menuItem}
                            onPress={() => {
                                onClose();
                                onEdit();
                            }}
                        >
                            <Text style={styles.menuItemText}>쪼인 수정</Text>
                        </Pressable>
                    )}
                    {onMemberManagement && (
                        <Pressable
                            style={styles.menuItem}
                            onPress={() => {
                                onClose();
                                onMemberManagement();
                            }}
                        >
                            <Text style={styles.menuItemText}>멤버 관리</Text>
                        </Pressable>
                    )}
                    {onDelete && (
                        <Pressable
                            style={styles.menuItem}
                            onPress={() => {
                                onClose();
                                onDelete();
                            }}
                        >
                            <Text style={styles.menuItemText}>쪼인 삭제</Text>
                        </Pressable>
                    )}
                </View>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    menuOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.3)",
        justifyContent: "flex-start",
        alignItems: "flex-end",
        paddingTop: 108,
        paddingRight: 20,
    },
    menuContainer: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        width: 193,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -1 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 5,
    },
    menuItem: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    menuItemText: {
        ...Typography.bodyLarge,
        color: Colors.extra[600],
    },
});

