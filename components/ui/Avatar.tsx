/**
 * Avatar 컴포넌트 (Tamagui 스타일링 활용)
 * Figma 디자인 시스템 기반 아바타 컴포넌트
 */

import { Colors } from "@/constants/designTokens";
import { resolveSupabaseImageUrl } from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { LinearGradient } from "expo-linear-gradient";
import {
    Image,
    ImageSourcePropType,
    Pressable,
    StyleSheet,
    View,
} from "react-native";

export type AvatarSize = "small" | "medium" | "large";

export interface AvatarProps {
    imageUri?: string | ImageSourcePropType;
    size?: AvatarSize;
    onEditPress?: () => void;
    onAddPress?: () => void;
}

const sizeStyles = {
    small: {
        container: 40,
        icon: 16,
        iconContainer: 20,
        headRadius: 6,
        bodyWidth: 20,
        bodyHeight: 20,
    },
    medium: {
        container: 60,
        icon: 20,
        iconContainer: 24,
        headRadius: 9,
        bodyWidth: 30,
        bodyHeight: 30,
    },
    large: {
        container: 84,
        icon: 24,
        iconContainer: 28,
        headRadius: 13,
        bodyWidth: 42,
        bodyHeight: 42,
    },
};

// 사용자 실루엣 컴포넌트 (이미지가 없을 때)
function UserIcon({ size }: { size: AvatarSize }) {
    const sizeStyle = sizeStyles[size] || sizeStyles.large;
    const containerSize = sizeStyle.container || 84;

    // NaN 방지를 위한 안전한 계산
    const headRadius = sizeStyle.headRadius || 13;
    const bodyWidth = sizeStyle.bodyWidth || 42;
    const bodyHeight = sizeStyle.bodyHeight || 42;
    const headTop = containerSize * 0.38 - headRadius;
    const bodyTop = containerSize * 0.6;

    return (
        <View
            style={[
                styles.userIconContainer,
                {
                    width: containerSize,
                    height: containerSize,
                    borderRadius: containerSize / 2,
                },
            ]}
        >
            {/* 머리 */}
            <View
                style={[
                    styles.userHead,
                    {
                        width: headRadius * 2,
                        height: headRadius * 2,
                        borderRadius: headRadius,
                        top: headTop,
                    },
                ]}
            />
            {/* 몸통 */}
            <LinearGradient
                colors={["#FFFFFF", "#E8E4EB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={[
                    styles.userBody,
                    {
                        width: bodyWidth,
                        height: bodyHeight,
                        borderRadius: bodyHeight / 2,
                        top: bodyTop,
                    },
                ]}
            />
        </View>
    );
}

export function Avatar({
    imageUri,
    size = "large",
    onEditPress,
    onAddPress,
}: AvatarProps) {
    const sizeStyle = sizeStyles[size] || sizeStyles.large;
    const hasImage = !!imageUri;

    // NaN 방지를 위한 안전한 값 확인
    const containerSize = sizeStyle.container || 84;
    const iconContainerSize = sizeStyle.iconContainer || 28;
    const iconSize = sizeStyle.icon || 24;

    const handlePress = () => {
        if (hasImage && onEditPress) {
            onEditPress();
        } else if (!hasImage && onAddPress) {
            onAddPress();
        }
    };

    return (
        <Pressable
            onPress={handlePress}
            style={[
                styles.container,
                { width: containerSize, height: containerSize },
            ]}
        >
            {hasImage ? (
                // 이미지가 있을 때
                <>
                    <Image
                        source={
                            typeof imageUri === "string"
                                ? {
                                      uri:
                                          resolveSupabaseImageUrl(imageUri) ||
                                          imageUri,
                                      cache: "force-cache",
                                  }
                                : imageUri
                        }
                        style={[
                            styles.image,
                            {
                                width: containerSize,
                                height: containerSize,
                                borderRadius: containerSize / 2,
                            },
                        ]}
                        resizeMode="cover"
                        onError={(error) => {
                            console.error("[Avatar] Image load error:", {
                                imageUri,
                                error: error.nativeEvent?.error,
                                errorMessage: error.nativeEvent?.error?.message,
                            });
                        }}
                        onLoad={() => {
                            console.log(
                                "[Avatar] Image loaded successfully:",
                                imageUri
                            );
                        }}
                    />
                    {onEditPress && (
                        <View
                            style={[
                                styles.iconContainer,
                                {
                                    width: iconContainerSize,
                                    height: iconContainerSize,
                                    borderRadius: iconContainerSize / 2,
                                    bottom: 0,
                                    right: 0,
                                },
                            ]}
                        >
                            <MaterialIcons
                                name="edit"
                                size={iconSize}
                                color={Colors.white}
                            />
                        </View>
                    )}
                </>
            ) : (
                // 이미지가 없을 때
                <>
                    <UserIcon size={size} />
                    {onAddPress && (
                        <View
                            style={[
                                styles.iconContainer,
                                {
                                    width: iconContainerSize,
                                    height: iconContainerSize,
                                    borderRadius: iconContainerSize / 2,
                                    bottom: 0,
                                    right: 0,
                                },
                            ]}
                        >
                            <MaterialIcons
                                name="add"
                                size={iconSize}
                                color={Colors.white}
                            />
                        </View>
                    )}
                </>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "relative",
    },
    image: {
        borderWidth: 1.43,
        borderColor: Colors.primary[300],
    },
    userIconContainer: {
        backgroundColor: "#F0F0F0",
        borderWidth: 1.43,
        borderColor: Colors.primary[300],
        overflow: "hidden",
        alignItems: "center",
    },
    userHead: {
        position: "absolute",
        backgroundColor: Colors.white,
    },
    userBody: {
        position: "absolute",
    },
    iconContainer: {
        position: "absolute",
        backgroundColor: Colors.extra[400],
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: Colors.white,
    },
});
