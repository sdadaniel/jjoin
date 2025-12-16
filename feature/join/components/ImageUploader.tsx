/**
 * 대표사진 업로드 컴포넌트
 * 최대 5장, 드래그 순서 변경, 첫 번째가 대표사진, 삭제 기능
 */

import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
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
    maxImages?: number; // 기본값: 5
}

export function ImageUploader({
    images,
    onImagesChange,
    maxImages = 5,
}: ImageUploaderProps) {
    const pickImage = async () => {
        if (images.length >= maxImages) {
            Alert.alert("알림", `최대 ${maxImages}장까지 선택할 수 있어요`);
            return;
        }

        const { status } =
            await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
            Alert.alert("알림", "갤러리 접근 권한이 필요해요");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 0.8,
            selectionLimit: maxImages - images.length,
        });

        if (!result.canceled && result.assets) {
            const newImages = result.assets.map((asset) => asset.uri);
            onImagesChange([...images, ...newImages].slice(0, maxImages));
        }
    };

    const removeImage = (index: number) => {
        const newImages = images.filter((_, i) => i !== index);
        onImagesChange(newImages);
    };

    return (
        <View style={styles.container}>
            <View style={styles.labelRow}>
                <Text style={styles.label}>대표사진</Text>
                <Text style={styles.required}>*</Text>
            </View>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {images.map((uri, index) => (
                    <View key={index} style={styles.imageWrapper}>
                        <Image source={{ uri }} style={styles.image} />
                        {index === 0 && (
                            <View style={styles.representativeBadge}>
                                <Text style={styles.representativeText}>
                                    대표
                                </Text>
                            </View>
                        )}
                        <Pressable
                            style={styles.removeButton}
                            onPress={() => removeImage(index)}
                        >
                            <MaterialIcons
                                name="close"
                                size={16}
                                color={Colors.white}
                            />
                        </Pressable>
                    </View>
                ))}
                {images.length < maxImages && (
                    <Pressable style={styles.addButton} onPress={pickImage}>
                        <MaterialIcons
                            name="add"
                            size={24}
                            color={Colors.extra[400]}
                        />
                    </Pressable>
                )}
            </ScrollView>
            <Text style={styles.hint}>
                {images.length}/{maxImages} (첫 번째 사진이 대표사진이에요)
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: Spacing.md,
    },
    labelRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    label: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
    },
    required: {
        ...Typography.subtitleMedium,
        color: Colors.error,
        marginLeft: 2,
    },
    scrollContent: {
        gap: Spacing.md,
        paddingVertical: Spacing.xs,
    },
    imageWrapper: {
        position: "relative",
        width: 100,
        height: 100,
        borderRadius: BorderRadius.md,
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: "100%",
        resizeMode: "cover",
    },
    representativeBadge: {
        position: "absolute",
        top: 4,
        left: 4,
        backgroundColor: Colors.primary[300],
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: BorderRadius.sm,
    },
    representativeText: {
        ...Typography.caption,
        color: Colors.white,
        fontSize: 10,
    },
    removeButton: {
        position: "absolute",
        top: 4,
        right: 4,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        alignItems: "center",
        justifyContent: "center",
    },
    addButton: {
        width: 100,
        height: 100,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.extra[300],
        borderStyle: "dashed",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.extra[100],
    },
    hint: {
        ...Typography.caption,
        color: Colors.extra[500],
    },
});
