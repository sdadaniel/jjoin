import { useAuth } from "@/context";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { getAuthService } from "@/service/auth";
import { AuthProviderType } from "@/service/auth/types";
import { fetchMemberByUuid } from "@/service/member";
import { useUserStore } from "@/store";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
    Animated,
    Image,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

// 이미지 경로
const profileImages = [
    require("../../assets/login/da67a2d9d8458e60c859dc2c9435f5ffc0f94354.png"),
    require("../../assets/login/c10898dd1a2669c80c3c684fca1cdded5de4d751.png"),
    require("../../assets/login/81d056558f79b8e1ab9dc6511c25855b5a85452d.png"),
    require("../../assets/login/0f93eb6ac39fd6f4e2b0c2885a2f813c2beadccd.png"),
    require("../../assets/login/c139b1bf7f24f431c7e8686090ff80ec9612fd05.png"),
    require("../../assets/login/107185e60d24ce2c078af42697c809fb2aa0f737.png"),
    require("../../assets/login/ffaa9e1ebb5143dd8c1736262b1816e8280ba1d1.png"),
    require("../../assets/login/639225c071d4d3311b2afe6a033cf371cc560baa.png"),
    require("../../assets/login/03e05f8f5eaf6a4cace5a8e0285ff04a01883891.png"),
    require("../../assets/login/2f235c60c56696e41fa5f2d4e8f1ec1643815e5e.png"),
    require("../../assets/login/273627943f5a339aa0e90994246572e9e18fc6fd.png"),
    require("../../assets/login/77bed3abe3253a3841cdcb6c154b0be62281303d.png"),
];

const kakaoLoginImage = require("../../assets/login/0afc9a6a97277925ed7dd7aec85ab9f96e2c5ad9.png");

const LoginScreen = () => {
    useAuthGuard({
        requireAuth: false,
    });

    const { signIn } = useAuth();

    const { user } = useUserStore();
    const authService = getAuthService();
    const router = useRouter();

    const rotateAnim = useRef(new Animated.Value(0)).current;

    const uuid = "095523fa-0e7e-4ce5-a15c-709f2b4f30dc";

    useEffect(() => {
        fetchMemberByUuid(uuid).then((member) => {
            console.log("member", member);
        });
    }, []);

    useEffect(() => {
        // 회전 애니메이션
        Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 20000,
                useNativeDriver: true,
            })
        ).start();
    }, [rotateAnim]);

    const onAppleSignIn = async () => {
        try {
            const result = await signIn(AuthProviderType.APPLE);

            if (result?.needSignUp) {
                router.push({
                    pathname: "/auth/sign-up",
                    params: { uuid: result?.uuid },
                });
            }

            // 로그인 성공 시 리다이렉트는 useAuthGuard에서 처리됨
        } catch (error) {
            console.error("Apple Sign in error:", error);
        }
    };

    const onKakaoSignIn = async () => {
        try {
            const result = await signIn(AuthProviderType.KAKAO);

            // 유저가 없으면 sign-up 페이지로 이동
            if (result?.needSignUp) {
                router.push({
                    pathname: "/auth/sign-up",
                    params: { uuid: result?.uuid },
                });
            } else {
                router.replace("/");
            }
        } catch (error) {
            console.error("Kakao Sign in error:", error);
        }
    };

    const rotateInterpolate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
    });

    // 프로필 이미지 위치 계산 (원형 배치)
    const profilePositions = profileImages.map((_, index) => {
        const angle = (index * 360) / profileImages.length;
        const radius = 165;
        const radian = (angle * Math.PI) / 180;
        return {
            x: radius * Math.cos(radian),
            y: radius * Math.sin(radian),
            rotation: angle + 180,
        };
    });

    return (
        <View style={styles.container}>
            <Text>{JSON.stringify(user)}</Text>
            {/* 하단 프로필 이미지 원형 배치 */}
            <View style={styles.profileContainer}>
                <Animated.View
                    style={[
                        styles.rotatingContainer,
                        {
                            transform: [{ rotate: rotateInterpolate }],
                        },
                    ]}
                >
                    {profilePositions.map((pos, index) => {
                        const imageRotation = pos.rotation;
                        return (
                            <Animated.View
                                key={index}
                                style={[
                                    styles.profileImageWrapper,
                                    {
                                        transform: [
                                            { translateX: pos.x },
                                            { translateY: pos.y },
                                            { rotate: `${-imageRotation}deg` },
                                        ],
                                    },
                                ]}
                            >
                                <View style={styles.profileImageContainer}>
                                    <Image
                                        source={profileImages[index]}
                                        style={styles.profileImage}
                                        resizeMode="cover"
                                    />
                                </View>
                            </Animated.View>
                        );
                    })}
                </Animated.View>
            </View>

            {/* 텍스트 섹션 */}
            <View style={styles.textSection}>
                <Text style={styles.titleLine1}>
                    관심사로 <Text style={styles.titleHighlight}>쪼인</Text>된
                    우리들은
                </Text>
                <Text style={styles.titleLine2}>
                    진짜 <Text style={styles.titleHighlight}>친구</Text>
                    입니다
                </Text>
                <Text style={styles.subtitle}>
                    40대 이상을 위한 모임 서비스
                </Text>
            </View>

            {/* 하단 그라데이션 - 위에서 아래로 흰색 투명에서 흰색으로 */}
            <LinearGradient
                colors={["rgba(250, 250, 250, 0.00)", "#FAFAFA"]}
                locations={[0.3, 0.7]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.gradient}
            />

            {/* 카카오 로그인 버튼 */}
            <View style={styles.buttonContainer}>
                <Pressable style={styles.kakaoButton} onPress={onKakaoSignIn}>
                    <View style={styles.kakaoButtonBackground} />
                    <Image
                        source={kakaoLoginImage}
                        style={styles.kakaoButtonImage}
                        resizeMode="contain"
                    />
                </Pressable>
            </View>

            {/* Apple 로그인 버튼 (iOS만) */}
            {Platform.OS === "ios" && (
                <View style={styles.appleButtonContainer}>
                    {(() => {
                        const AppleButton = authService
                            .getProvider(AuthProviderType.APPLE)
                            ?.getSignInButton?.(onAppleSignIn);
                        return AppleButton ? (
                            <View style={styles.appleButtonWrapper}>
                                <AppleButton onPress={onAppleSignIn} />
                            </View>
                        ) : null;
                    })()}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FAFAFA",
    },
    profileContainer: {
        position: "absolute",
        bottom: -100,
        left: "50%",
        marginLeft: -211.5,
        width: 423,
        height: 423,
        alignItems: "center",
        justifyContent: "center",
    },
    rotatingContainer: {
        width: 423,
        height: 423,
        alignItems: "center",
        justifyContent: "center",
    },
    profileImageWrapper: {
        position: "absolute",
        width: 93,
        height: 93,
        alignItems: "center",
        justifyContent: "center",
    },
    profileImageContainer: {
        width: 93,
        height: 93,
        borderRadius: 9.909,
        borderWidth: 1.858,
        borderColor: "#FFFFFF",
        overflow: "hidden",
        shadowColor: "#ECECEC",
        shadowOffset: {
            width: 1.239,
            height: 2.477,
        },
        shadowOpacity: 0.51,
        shadowRadius: 2.477,
        elevation: 3,
    },
    profileImage: {
        width: "100%",
        height: "100%",
    },
    textSection: {
        position: "absolute",
        top: 213,
        left: 0,
        right: 0,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    titleLine1: {
        fontFamily: Platform.select({
            ios: "Pretendard",
            android: "sans-serif",
            default: "sans-serif",
        }),
        fontWeight: "700",
        fontSize: 20,
        lineHeight: 28,
        color: "#000000",
        textAlign: "center",
    },
    titleHighlight: {
        color: "#6e17c5",
        fontWeight: "700",
    },
    titleLine2: {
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
        marginTop: 12,
    },
    gradient: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 444,
    },
    buttonContainer: {
        position: "absolute",
        bottom: 20,
        left: 16,
        right: 16,
        height: 52,
        alignItems: "center",
        justifyContent: "center",
    },
    kakaoButton: {
        width: "100%",
        height: 52,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },
    kakaoButtonBackground: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "#FEE500",
    },
    kakaoButtonImage: {
        width: 211.467,
        height: 52,
    },
    appleButtonContainer: {
        position: "absolute",
        bottom: 90,
        left: 16,
        right: 16,
        alignItems: "center",
    },
    appleButtonWrapper: {
        width: "100%",
    },
});

export default LoginScreen;
