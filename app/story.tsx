import { Avatar, Button, Checkbox, Chip, Input, Radio } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { useToast } from "@/context";
import { useUserStore } from "@/store";
import { supabase } from "@/util/supabase";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const StoryScreen = () => {
    const router = useRouter();
    const { user } = useUserStore();
    const { showToast } = useToast();
    const [nickname, setNickname] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);

    // Chip 예시용 상태
    const [selectedMultiChips, setSelectedMultiChips] = useState<string[]>([]);
    const [selectedSingleChip, setSelectedSingleChip] = useState<string>("");
    const multiChips = ["운동", "독서", "여행", "음악", "요리"];
    const singleChips = ["남성", "여성"];

    // Radio 예시용 상태
    const [selectedRadio, setSelectedRadio] = useState<string>("option1");

    // Checkbox 예시용 상태
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);

    useEffect(() => {
        // 현재 로그인된 사용자 정보가 없으면 로그인 페이지로 리다이렉트
        if (!user) {
            router.replace("/auth/sign-in");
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
            // 글로벌 Toast 메시지 표시
            showToast("회원가입이 완료되었습니다!");
            // 회원가입 완료 후 메인 페이지로 이동
            setTimeout(() => {
                router.replace("/home");
            }, 2000);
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
        <View style={styles.container}>
            <Pressable onPress={() => router.back()}>
                <Text>뒤로가기</Text>
            </Pressable>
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

                    {/* Avatar 컴포넌트 예시 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Avatar 예시</Text>
                        <View style={styles.avatarContainer}>
                            <View style={styles.avatarItem}>
                                <Avatar
                                    size="large"
                                    onAddPress={() => console.log("Add avatar")}
                                />
                                <Text style={styles.avatarLabel}>
                                    이미지 없음 (Large)
                                </Text>
                            </View>
                            <View style={styles.avatarItem}>
                                <Avatar
                                    imageUri={require("@/assets/icons/bab0db7ad8ce49d6ab481b629601b1b2eb09411f.png")}
                                    size="large"
                                    onEditPress={() =>
                                        console.log("Edit avatar")
                                    }
                                />
                                <Text style={styles.avatarLabel}>
                                    이미지 있음 (Large)
                                </Text>
                            </View>
                            <View style={styles.avatarItem}>
                                <Avatar
                                    size="medium"
                                    onAddPress={() => console.log("Add avatar")}
                                />
                                <Text style={styles.avatarLabel}>
                                    이미지 없음 (Medium)
                                </Text>
                            </View>
                            <View style={styles.avatarItem}>
                                <Avatar
                                    imageUri={require("@/assets/icons/bab0db7ad8ce49d6ab481b629601b1b2eb09411f.png")}
                                    size="medium"
                                    onEditPress={() =>
                                        console.log("Edit avatar")
                                    }
                                />
                                <Text style={styles.avatarLabel}>
                                    이미지 있음 (Medium)
                                </Text>
                            </View>
                            <View style={styles.avatarItem}>
                                <Avatar
                                    size="small"
                                    onAddPress={() => console.log("Add avatar")}
                                />
                                <Text style={styles.avatarLabel}>
                                    이미지 없음 (Small)
                                </Text>
                            </View>
                            <View style={styles.avatarItem}>
                                <Avatar
                                    imageUri={require("@/assets/icons/bab0db7ad8ce49d6ab481b629601b1b2eb09411f.png")}
                                    size="small"
                                    onEditPress={() =>
                                        console.log("Edit avatar")
                                    }
                                />
                                <Text style={styles.avatarLabel}>
                                    이미지 있음 (Small)
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* 타이포그래피 예시 섹션 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            타이포그래피 예시
                        </Text>
                        <View style={styles.typographyContainer}>
                            <Text
                                style={[Typography.h1, styles.typographyLabel]}
                            >
                                H1 - Size: 24 / Line Height: 28 / Weight: 700
                            </Text>
                            <Text
                                style={[Typography.h2, styles.typographyLabel]}
                            >
                                H2 - Size: 20 / Line Height: 28 / Weight: 700
                            </Text>
                            <Text
                                style={[Typography.h3, styles.typographyLabel]}
                            >
                                H3 - Size: 18 / Line Height: 24 / Weight: 700
                            </Text>
                            <Text
                                style={[
                                    Typography.subtitleLarge,
                                    styles.typographyLabel,
                                ]}
                            >
                                Subtitle Large - Size: 16 / Line Height: 24 /
                                Weight: 600
                            </Text>
                            <Text
                                style={[
                                    Typography.subtitleMedium,
                                    styles.typographyLabel,
                                ]}
                            >
                                Subtitle Medium - Size: 14 / Line Height: 20 /
                                Weight: 600
                            </Text>
                            <Text
                                style={[
                                    Typography.bodyLarge,
                                    styles.typographyLabel,
                                ]}
                            >
                                Body Large - Size: 16 / Line Height: 24 /
                                Weight: 500
                            </Text>
                            <Text
                                style={[
                                    Typography.bodyMedium,
                                    styles.typographyLabel,
                                ]}
                            >
                                Body Medium - Size: 14 / Line Height: 22 /
                                Weight: 500
                            </Text>
                            <Text
                                style={[
                                    Typography.caption,
                                    styles.typographyLabel,
                                ]}
                            >
                                Caption - Size: 13 / Line Height: 16 / Weight:
                                500
                            </Text>
                        </View>
                    </View>

                    {/* 글로벌 Toast 예시 섹션 */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            글로벌 Toast 예시
                        </Text>
                        <View style={styles.toastExampleContainer}>
                            <Button
                                title="기본 토스트 (2초)"
                                onPress={() => {
                                    showToast("기본 토스트 메시지입니다.");
                                }}
                                variant="fill"
                                color="primary"
                                size="medium"
                            />
                            <Button
                                title="긴 토스트 (3초)"
                                onPress={() => {
                                    showToast(
                                        "이것은 조금 더 긴 토스트 메시지입니다. 3초 동안 표시됩니다.",
                                        3000
                                    );
                                }}
                                variant="fill"
                                color="primary"
                                size="medium"
                            />
                            <Button
                                title="짧은 토스트 (1초)"
                                onPress={() => {
                                    showToast("1초 토스트", 1000);
                                }}
                                variant="line"
                                color="primary"
                                size="medium"
                            />
                            <Button
                                title="성공 메시지"
                                onPress={() => {
                                    showToast("작업이 완료되었어요!");
                                }}
                                variant="fill"
                                color="primary"
                                size="medium"
                            />
                            <Button
                                title="에러 메시지"
                                onPress={() => {
                                    showToast("오류가 발생했습니다.");
                                }}
                                variant="line"
                                color="extra"
                                size="medium"
                            />
                        </View>
                    </View>

                    {/* 입력 폼 */}
                    <View style={styles.form}>
                        {/* Input 컴포넌트 예시 */}
                        <Input
                            label="이름"
                            placeholder="이름을 입력해주세요"
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                            editable={!loading}
                            state={
                                name
                                    ? name.length < 2
                                        ? "error"
                                        : "typed"
                                    : "placeholder"
                            }
                            errorMessage={
                                name && name.length < 2
                                    ? "이름은 2자 이상 입력해주세요"
                                    : undefined
                            }
                        />

                        <Input
                            label="닉네임"
                            placeholder="닉네임을 입력해주세요"
                            value={nickname}
                            onChangeText={setNickname}
                            autoCapitalize="none"
                            editable={!loading}
                            state={
                                nickname
                                    ? nickname.length < 2
                                        ? "error"
                                        : "typed"
                                    : "placeholder"
                            }
                            errorMessage={
                                nickname && nickname.length < 2
                                    ? "닉네임은 2자 이상 입력해주세요"
                                    : undefined
                            }
                        />

                        {/* Chip 컴포넌트 예시 - Multi Variant */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>
                                Chip - Multi Variant
                            </Text>
                            <View style={styles.chipContainer}>
                                {multiChips.map((chip) => (
                                    <Chip
                                        key={chip}
                                        label={chip}
                                        selected={selectedMultiChips.includes(
                                            chip
                                        )}
                                        variant="multi"
                                        onPress={() => {
                                            if (
                                                selectedMultiChips.includes(
                                                    chip
                                                )
                                            ) {
                                                setSelectedMultiChips(
                                                    selectedMultiChips.filter(
                                                        (c) => c !== chip
                                                    )
                                                );
                                            } else {
                                                setSelectedMultiChips([
                                                    ...selectedMultiChips,
                                                    chip,
                                                ]);
                                            }
                                        }}
                                    />
                                ))}
                            </View>
                        </View>

                        {/* Chip 컴포넌트 예시 - Single Variant */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>
                                Chip - Single Variant
                            </Text>
                            <View style={styles.chipContainer}>
                                {singleChips.map((chip) => (
                                    <Chip
                                        key={chip}
                                        label={chip}
                                        selected={selectedSingleChip === chip}
                                        variant="single"
                                        onPress={() =>
                                            setSelectedSingleChip(chip)
                                        }
                                    />
                                ))}
                            </View>
                        </View>

                        {/* Radio 컴포넌트 예시 */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>알림 설정</Text>
                            <View style={styles.radioContainer}>
                                <View style={styles.radioItem}>
                                    <Radio
                                        selected={selectedRadio === "option1"}
                                        onPress={() =>
                                            setSelectedRadio("option1")
                                        }
                                    />
                                    <Text style={styles.radioLabel}>
                                        푸시 알림 받기
                                    </Text>
                                </View>
                                <View style={styles.radioItem}>
                                    <Radio
                                        selected={selectedRadio === "option2"}
                                        onPress={() =>
                                            setSelectedRadio("option2")
                                        }
                                    />
                                    <Text style={styles.radioLabel}>
                                        알림 받지 않기
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* Checkbox 컴포넌트 예시 */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>약관 동의</Text>
                            <View style={styles.checkboxContainer}>
                                <View style={styles.checkboxItem}>
                                    <Checkbox
                                        checked={agreedToTerms}
                                        onPress={() =>
                                            setAgreedToTerms(!agreedToTerms)
                                        }
                                    />
                                    <Text style={styles.checkboxLabel}>
                                        이용약관에 동의합니다 (필수)
                                    </Text>
                                </View>
                                <View style={styles.checkboxItem}>
                                    <Checkbox
                                        checked={agreedToPrivacy}
                                        onPress={() =>
                                            setAgreedToPrivacy(!agreedToPrivacy)
                                        }
                                    />
                                    <Text style={styles.checkboxLabel}>
                                        개인정보 처리방침에 동의합니다 (필수)
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* Button 컴포넌트 예시들 */}
                        <View style={styles.buttonSection}>
                            <Text style={styles.sectionTitle}>
                                버튼 모든 Variant 조합
                            </Text>

                            {/* Primary Fill - 모든 Size */}
                            <View style={styles.colorSection}>
                                <Text style={styles.colorTitle}>
                                    Primary Fill
                                </Text>
                                <View style={styles.sizeGroup}>
                                    <Button
                                        title="Large"
                                        onPress={() => {}}
                                        variant="fill"
                                        color="primary"
                                        size="large"
                                    />
                                    <Button
                                        title="Medium"
                                        onPress={() => {}}
                                        variant="fill"
                                        color="primary"
                                        size="medium"
                                    />
                                    <Button
                                        title="Small"
                                        onPress={() => {}}
                                        variant="fill"
                                        color="primary"
                                        size="small"
                                    />
                                </View>
                            </View>

                            {/* Primary Line - 모든 Size */}
                            <View style={styles.colorSection}>
                                <Text style={styles.colorTitle}>
                                    Primary Line
                                </Text>
                                <View style={styles.sizeGroup}>
                                    <Button
                                        title="Large"
                                        onPress={() => {}}
                                        variant="line"
                                        color="primary"
                                        size="large"
                                    />
                                    <Button
                                        title="Medium"
                                        onPress={() => {}}
                                        variant="line"
                                        color="primary"
                                        size="medium"
                                    />
                                    <Button
                                        title="Small"
                                        onPress={() => {}}
                                        variant="line"
                                        color="primary"
                                        size="small"
                                    />
                                </View>
                            </View>

                            {/* Extra Fill - 모든 Size */}
                            <View style={styles.colorSection}>
                                <Text style={styles.colorTitle}>
                                    Extra Fill
                                </Text>
                                <View style={styles.sizeGroup}>
                                    <Button
                                        title="Large"
                                        onPress={() => {}}
                                        variant="fill"
                                        color="extra"
                                        size="large"
                                    />
                                    <Button
                                        title="Medium"
                                        onPress={() => {}}
                                        variant="fill"
                                        color="extra"
                                        size="medium"
                                    />
                                    <Button
                                        title="Small"
                                        onPress={() => {}}
                                        variant="fill"
                                        color="extra"
                                        size="small"
                                    />
                                </View>
                            </View>

                            {/* Extra Line - 모든 Size */}
                            <View style={styles.colorSection}>
                                <Text style={styles.colorTitle}>
                                    Extra Line
                                </Text>
                                <View style={styles.sizeGroup}>
                                    <Button
                                        title="Large"
                                        onPress={() => {}}
                                        variant="line"
                                        color="extra"
                                        size="large"
                                    />
                                    <Button
                                        title="Medium"
                                        onPress={() => {}}
                                        variant="line"
                                        color="extra"
                                        size="medium"
                                    />
                                    <Button
                                        title="Small"
                                        onPress={() => {}}
                                        variant="line"
                                        color="extra"
                                        size="small"
                                    />
                                </View>
                            </View>

                            <Text style={styles.sectionTitle}>
                                버튼 상태 예시
                            </Text>

                            {/* Disabled 상태 */}
                            <View style={styles.colorSection}>
                                <Text style={styles.colorTitle}>
                                    Disabled 상태
                                </Text>
                                <View style={styles.sizeGroup}>
                                    <Button
                                        title="Disabled Fill"
                                        onPress={() => {}}
                                        variant="fill"
                                        color="primary"
                                        size="medium"
                                        disabled={true}
                                    />
                                    <Button
                                        title="Disabled Line"
                                        onPress={() => {}}
                                        variant="line"
                                        color="primary"
                                        size="medium"
                                        disabled={true}
                                    />
                                </View>
                            </View>

                            {/* Loading 상태 */}
                            <View style={styles.colorSection}>
                                <Text style={styles.colorTitle}>
                                    Loading 상태
                                </Text>
                                <View style={styles.sizeGroup}>
                                    <Button
                                        title="Loading Fill"
                                        onPress={() => {}}
                                        variant="fill"
                                        color="primary"
                                        size="medium"
                                        loading={true}
                                    />
                                    <Button
                                        title="Loading Line"
                                        onPress={() => {}}
                                        variant="line"
                                        color="primary"
                                        size="medium"
                                        loading={true}
                                    />
                                </View>
                            </View>

                            {/* 실제 사용 예시 */}
                            <Text style={styles.sectionTitle}>
                                실제 사용 예시
                            </Text>

                            {/* Primary Fill Large */}
                            <Button
                                title="완료 (Primary Fill Large)"
                                onPress={handleSignUp}
                                variant="fill"
                                color="primary"
                                size="large"
                                disabled={
                                    loading ||
                                    !agreedToTerms ||
                                    !agreedToPrivacy
                                }
                                loading={loading}
                            />

                            {/* Primary Line Medium */}
                            <Button
                                title="취소 (Primary Line Medium)"
                                onPress={() => router.back()}
                                variant="line"
                                color="primary"
                                size="medium"
                                disabled={loading}
                            />

                            {/* Extra Fill Small */}
                            <Button
                                title="추가 정보 입력 (Extra Fill Small)"
                                onPress={() => {}}
                                variant="fill"
                                color="extra"
                                size="small"
                                disabled={loading}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>
        </View>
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
        ...Typography.h2,
        color: Colors.extra[700],
        textAlign: "center",
        marginBottom: 12,
    },
    subtitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[400],
        textAlign: "center",
    },
    form: {
        gap: 32,
    },
    section: {
        gap: 12,
    },
    sectionTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
    },
    chipContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    radioContainer: {
        gap: 16,
    },
    radioItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    radioLabel: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
    },
    checkboxContainer: {
        gap: 16,
    },
    checkboxItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    checkboxLabel: {
        ...Typography.bodyLarge,
        color: Colors.extra[700],
    },
    buttonSection: {
        gap: 12,
        marginTop: 8,
    },
    typographyContainer: {
        gap: 16,
        paddingVertical: 16,
    },
    typographyLabel: {
        color: Colors.extra[700],
    },
    avatarContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 24,
        paddingVertical: 16,
    },
    avatarItem: {
        alignItems: "center",
        gap: 8,
    },
    avatarLabel: {
        ...Typography.caption,
        color: Colors.extra[600],
        textAlign: "center",
    },
    toastExampleContainer: {
        gap: 12,
        paddingVertical: 16,
    },
    colorSection: {
        gap: 12,
        marginBottom: 24,
    },
    colorTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        fontWeight: "600",
    },
    variantGroup: {
        flexDirection: "row",
        gap: 12,
        flexWrap: "wrap",
    },
    sizeGroup: {
        flexDirection: "row",
        gap: 12,
        flexWrap: "wrap",
        alignItems: "center",
    },
});

export default StoryScreen;
