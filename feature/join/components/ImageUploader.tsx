/**
 * 이미지 업로더 컴포넌트
 */

import { Colors, Typography } from "@/constants/designTokens";
import * as ImagePicker from "expo-image-picker";
import {
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export interface ImageUploaderProps {
    images: string[];
    onImagesChange: (images: string[]) => void;
    maxImages?: number;
}

export function ImageUploader({
    images,
    onImagesChange,
    maxImages = 5,
}: ImageUploaderProps) {
    const pickImage = async () => {
        if (images.length >= maxImages) {
            Alert.alert("알림", `최대 ${maxImages}개까지 업로드할 수 있어요`);
            return;
        }

        const permissionResult =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert("권한 필요", "갤러리에 접근하려면 권한이 필요합니다.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            quality: 0.8,
            allowsMultipleSelection: true,
        });

        if (!result.canceled && result.assets) {
            const newImages = result.assets.map((asset) => asset.uri);
            const updatedImages = [...images, ...newImages].slice(0, maxImages);
            onImagesChange(updatedImages);
        }
    };

    const removeImage = (index: number) => {
        const updatedImages = images.filter((_, i) => i !== index);
        onImagesChange(updatedImages);
    };

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.imageScrollContent}
                style={styles.imageScroll}
            >
                {images.length < maxImages && (
                    <Pressable style={styles.addButton} onPress={pickImage}>
                        <Text style={styles.addButtonText}>+</Text>
                        <Text style={styles.addButtonLabel}>사진 추가</Text>
                    </Pressable>
                )}
                {images.map((uri, index) => (
                    <View key={index} style={styles.imageWrapper}>
                        <Image source={{ uri }} style={styles.image} />
                        <Pressable
                            style={styles.removeButton}
                            onPress={() => removeImage(index)}
                        >
                            <Text style={styles.removeButtonText}>×</Text>
                        </Pressable>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
    },
    imageScroll: {
        width: "100%",
    },
    imageScrollContent: {
        flexDirection: "row",
        gap: 12,
        paddingRight: 12,
    },
    imageWrapper: {
        width: 100,
        height: 100,
        borderRadius: 8,
        overflow: "hidden",
        position: "relative",
    },
    image: {
        width: "100%",
        height: "100%",
    },
    removeButton: {
        position: "absolute",
        top: 4,
        right: 4,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.extra[700],
        alignItems: "center",
        justifyContent: "center",
    },
    removeButtonText: {
        color: Colors.white,
        fontSize: 18,
        fontWeight: "bold",
    },
    addButton: {
        width: 100,
        height: 100,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.extra[300],
        borderStyle: "dashed",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
    },
    addButtonText: {
        ...Typography.subtitleLarge,
        color: Colors.extra[400],
    },
    addButtonLabel: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
});
