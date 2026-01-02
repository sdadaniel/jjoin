/**
 * 재사용 가능한 메뉴 모달 컴포넌트
 */

import { Colors, Typography } from "@/constants/designTokens";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

export interface MenuItem {
    label: string;
    onPress: () => void;
}

export interface MenuModalProps {
    visible: boolean;
    onClose: () => void;
    menuItems: MenuItem[];
}

export function MenuModal({ visible, onClose, menuItems }: MenuModalProps) {
    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.menuOverlay} onPress={onClose}>
                <View style={styles.menuContainer}>
                    {menuItems.map((item, index) => (
                        <Pressable
                            key={index}
                            style={[
                                styles.menuItem,
                                index < menuItems.length - 1 &&
                                    styles.menuItemBorder,
                            ]}
                            onPress={() => {
                                onClose();
                                item.onPress();
                            }}
                        >
                            <Text style={styles.menuItemText}>
                                {item.label}
                            </Text>
                        </Pressable>
                    ))}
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
        overflow: "hidden",
    },
    menuItem: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    menuItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.extra[100],
    },
    menuItemText: {
        ...Typography.bodyLarge,
        color: Colors.extra[600],
    },
});
