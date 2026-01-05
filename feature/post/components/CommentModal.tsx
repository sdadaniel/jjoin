/**
 * 댓글 작성 모달 컴포넌트
 */

import { Button } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import {
    Animated,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export interface CommentModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (content: string) => void;
    placeholder?: string;
    loading?: boolean;
}

export function CommentModal({
    visible,
    onClose,
    onSubmit,
    placeholder = "댓글을 작성",
    loading = false,
}: CommentModalProps) {
    const [commentText, setCommentText] = React.useState("");
    const slideAnim = React.useRef(new Animated.Value(300)).current;

    React.useEffect(() => {
        if (visible) {
            // 모달이 열릴 때 슬라이드 애니메이션
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }).start();
        } else {
            // 모달이 닫힐 때 초기 위치로
            slideAnim.setValue(300);
        }
    }, [visible, slideAnim]);

    const handleSubmit = () => {
        if (commentText.trim()) {
            onSubmit(commentText.trim());
            setCommentText("");
        }
    };

    const handleClose = () => {
        setCommentText("");
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="fade"
            transparent
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.container}
            >
                <Pressable style={styles.overlay} onPress={handleClose}>
                    <Animated.View
                        style={[
                            styles.modalContent,
                            {
                                transform: [{ translateY: slideAnim }],
                            },
                        ]}
                    >
                        <Pressable
                            onPress={(e) => e.stopPropagation()}
                            style={styles.modalContentInner}
                        >
                            {/* 헤더 */}
                            <View style={styles.header}>
                                <Text style={styles.headerTitle}>
                                    댓글 등록
                                </Text>
                                <Pressable
                                    onPress={handleClose}
                                    style={styles.closeButton}
                                >
                                    <MaterialIcons
                                        name="close"
                                        size={24}
                                        color={Colors.extra[600]}
                                    />
                                </Pressable>
                            </View>

                            {/* 입력 영역 */}
                            <View style={styles.inputSection}>
                                <View style={styles.inputContainer}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder={placeholder}
                                        placeholderTextColor={Colors.extra[400]}
                                        value={commentText}
                                        onChangeText={setCommentText}
                                        multiline
                                        autoFocus
                                        maxLength={500}
                                    />
                                </View>
                                <View style={styles.buttonContainer}>
                                    <Button
                                        title="등록"
                                        onPress={handleSubmit}
                                        variant="fill"
                                        color="primary"
                                        size="medium"
                                        disabled={
                                            !commentText.trim() || loading
                                        }
                                        loading={loading}
                                        style={styles.submitButton}
                                    />
                                </View>
                            </View>
                        </Pressable>
                    </Animated.View>
                </Pressable>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: Colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: "90%",
    },
    modalContentInner: {
        paddingTop: Spacing.xl,
        paddingBottom: Platform.OS === "ios" ? 40 : Spacing.xl,
        paddingHorizontal: Spacing.xl,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: Spacing.xxl,
    },
    headerTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
    },
    closeButton: {
        width: 32,
        height: 32,
        alignItems: "center",
        justifyContent: "center",
    },
    inputSection: {
        gap: Spacing.lg,
    },
    inputContainer: {
        backgroundColor: Colors.extra[100],
        borderWidth: 1,
        borderColor: Colors.extra[200],
        borderRadius: BorderRadius.md,
        minHeight: 100,
        padding: Spacing.lg,
    },
    input: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
        textAlignVertical: "top",
        padding: 0,
        margin: 0,
    },
    buttonContainer: {
        alignItems: "flex-end",
    },
    submitButton: {
        width: 108,
    },
});
