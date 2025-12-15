import { Button, Spacer } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function EditProfileScreen() {
    useAuthGuard({ requireAuth: true });
    const router = useRouter();

    const handleSave = () => {
        // TODO: 연결될 API와 폼 데이터 적용
        router.back();
    };

    return (
        <View style={styles.screen}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>프로필 수정</Text>
                <Text style={styles.headerSubtitle}>
                    기본 정보와 관심사를 업데이트할 수 있어요.
                </Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.placeholder}>
                    프로필 수정 폼이 연결될 예정입니다.
                </Text>
                <Spacer size={Spacing.xl} />
                <Button
                    title="저장하고 돌아가기"
                    variant="fill"
                    color="primary"
                    size="large"
                    onPress={handleSave}
                />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.md,
        gap: 6,
    },
    headerTitle: {
        ...Typography.h2,
        color: Colors.extra[700],
    },
    headerSubtitle: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
    },
    container: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxxl,
    },
    placeholder: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
    },
});
