import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { PortalHost } from "@gorhom/portal";
import {
    Modal,
    ModalProps,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export interface PortalModalProps extends ModalProps {
    title?: string;
    onRequestClose: () => void;
    showHeader?: boolean; // 헤더 표시 여부 (기본값: true)
}

export function PortalModal({
    children,
    title,
    onRequestClose,
    showHeader = true,
    ...modalProps
}: PortalModalProps) {
    return (
        <Modal
            {...modalProps}
            transparent={true}
            animationType="slide"
            onRequestClose={onRequestClose}
        >
            <View style={styles.overlay}>
                <View style={styles.portalHostWrapper} pointerEvents="box-none">
                    <PortalHost name="toast" />
                </View>
                <View style={styles.modalContainer}>
                    {showHeader && (
                        <View style={styles.header}>
                            {title && (
                                <Text style={styles.headerTitle}>{title}</Text>
                            )}
                            <Pressable
                                onPress={onRequestClose}
                                style={styles.closeButton}
                            >
                                <MaterialIcons
                                    name="close"
                                    size={24}
                                    color={Colors.extra[700]}
                                />
                            </Pressable>
                        </View>
                    )}
                    <View style={styles.content}>{children}</View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)", // 반투명 오버레이
        justifyContent: "flex-end",
    },
    portalHostWrapper: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
    },
    modalContainer: {
        backgroundColor: Colors.white,
        borderTopLeftRadius: BorderRadius.lg,
        borderTopRightRadius: BorderRadius.lg,
        maxHeight: "90%", // 상단에 약간의 공간을 남김
        minHeight: "90%",
    },
    header: {
        height: 54,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: Colors.extra[200],
        position: "relative",
    },
    headerTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        textAlign: "center",
    },
    closeButton: {
        position: "absolute",
        right: Spacing.xl,
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        flex: 1,
    },
});
