import { useUserStore } from "@/store";
import { supabase } from "@/util/supabase";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const SignUpScreen = () => {
    const router = useRouter();
    const { user } = useUserStore();
    const [nickname, setNickname] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // 현재 로그인된 사용자 정보가 없으면 로그인 페이지로 리다이렉트
        if (!user) {
            router.replace("/auth/login");
        }
    }, [user, router]);

    const handleSignUp = async () => {
        if (!nickname.trim() || !name.trim()) {
            Alert.alert("입력 오류", "모든 필드를 입력해주세요.");
            return;
        }

        if (!user?.uid) {
            Alert.alert("오류", "사용자 정보를 찾을 수 없습니다.");
            return;
        }

        setLoading(true);
        try {
            // member 테이블에 데이터 삽입
            const { data, error } = await supabase
                .from("member")
                .insert({
                    user_id: user.uid,
                    nickname: nickname.trim(),
                    name: name.trim(),
                    is_completed: true,
                })
                .select()
                .single();

            if (error) {
                console.error("회원가입 에러:", error);
                Alert.alert("오류", "회원가입 중 문제가 발생했습니다.");
                return;
            }

            console.log("회원가입 성공:", data);
            // 회원가입 완료 후 메인 페이지로 이동
            router.replace("/");
        } catch (error: any) {
            console.error("회원가입 에러:", error);
            Alert.alert(
                "오류",
                error.message || "회원가입 중 문제가 발생했습니다."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return null;
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.content}>
                    {/* 헤더 */}
                    <View style={styles.header}>
                        <Text style={styles.title}>회원가입</Text>
                        <Text style={styles.subtitle}>
                            추가 정보를 입력해주세요
                        </Text>
                    </View>

                    {/* 입력 폼 */}
                    <View style={styles.form}>
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>이름</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="이름을 입력해주세요"
                                placeholderTextColor="#AEAEAE"
                                value={name}
                                onChangeText={setName}
                                autoCapitalize="words"
                                editable={!loading}
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>닉네임</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="닉네임을 입력해주세요"
                                placeholderTextColor="#AEAEAE"
                                value={nickname}
                                onChangeText={setNickname}
                                autoCapitalize="none"
                                editable={!loading}
                            />
                        </View>

                        {/* 완료 버튼 */}
                        <Pressable
                            style={[
                                styles.submitButton,
                                loading && styles.submitButtonDisabled,
                            ]}
                            onPress={handleSignUp}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.submitButtonText}>
                                    완료
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FAFAFA",
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    header: {
        marginBottom: 48,
        alignItems: "center",
    },
    title: {
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
        fontWeight: "800",
        fontSize: 32,
        lineHeight: 38,
        color: "#000000",
        textAlign: "center",
        marginBottom: 12,
    },
    subtitle: {
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
        fontWeight: "600",
        fontSize: 16,
        lineHeight: 24,
        color: "#AEAEAE",
        textAlign: "center",
    },
    form: {
        gap: 24,
    },
    inputContainer: {
        gap: 8,
    },
    label: {
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
        fontWeight: "600",
        fontSize: 14,
        lineHeight: 20,
        color: "#000000",
    },
    input: {
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
        fontSize: 16,
        lineHeight: 24,
        color: "#000000",
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: "#ECECEC",
    },
    submitButton: {
        marginTop: 8,
        backgroundColor: "#6e17c5",
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: "center",
        justifyContent: "center",
        minHeight: 52,
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
        fontWeight: "700",
        fontSize: 16,
        lineHeight: 24,
        color: "#FFFFFF",
    },
});

export default SignUpScreen;
