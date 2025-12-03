import { getAuthService } from "@/service/auth";
import { useUserStore } from "@/store";
import { useRouter } from "expo-router";
import { Button, Card, H1, H2, Paragraph, XStack, YStack } from "tamagui";

export default function HomeScreen() {
    const router = useRouter();
    const { user } = useUserStore();
    const authService = getAuthService();

    const onSignOut = async () => {
        try {
            await authService.signOut();
            router.replace("/auth/login");
        } catch (error) {
            console.error("Sign out error:", error);
        }
    };

    return (
        <YStack
            flex={1}
            padding="$4"
            gap="$4"
            backgroundColor="$background"
            style={{
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <Card
                elevate
                size="$4"
                bordered
                padding="$4"
                width="100%"
                maxWidth={400}
            >
                <YStack gap="$3" style={{ alignItems: "center" }}>
                    <H1>로그인 성공</H1>
                    {user && (
                        <YStack gap="$2" style={{ alignItems: "center" }}>
                            <H2>환영합니다!</H2>
                            {user.displayName && (
                                <Paragraph size="$5">
                                    {user.displayName}님
                                </Paragraph>
                            )}
                            {user.email && (
                                <Paragraph size="$4" opacity={0.7}>
                                    {user.email}
                                </Paragraph>
                            )}
                        </YStack>
                    )}
                </YStack>
            </Card>

            <XStack gap="$3">
                <Button theme="red" onPress={onSignOut} size="$4">
                    로그아웃
                </Button>
            </XStack>
        </YStack>
    );
}
