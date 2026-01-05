/**
 * 이미지 업로더 컴포넌트
 */

import { Colors, Typography } from "@/constants/designTokens";
import {
    resolveSupabaseImageUrl,
    STORAGE_BUCKET_POST_IMAGE,
} from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as ImagePicker from "expo-image-picker";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import DraggableFlatList, {
    RenderItemParams,
} from "react-native-draggable-flatlist";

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
        const permissionResult =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert("권한 필요", "갤러리에 접근하려면 권한이 필요합니다.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.8,
            allowsMultipleSelection: true,
        });

        if (!result.canceled && result.assets) {
            const newImages = result.assets.map((asset) => asset.uri);
            const updatedImages = [...images, ...newImages].slice(0, maxImages);
            onImagesChange(updatedImages);
        }
    };

    const removeImage = (uri: string) => {
        const updatedImages = images.filter((img) => img !== uri);

        onImagesChange(updatedImages);
    };

    const handleDragEnd = ({ data }: { data: string[] }) => {
        onImagesChange(data);
    };

    const renderItem = ({
        item,
        drag,
        isActive,
        getIndex,
    }: RenderItemParams<string>) => {
        const isFirstImage = getIndex() === 0;
        // 로컬 파일 경로는 그대로 사용, Supabase Storage 경로는 URL로 변환
        const imageUri = resolveSupabaseImageUrl(
            item,
            STORAGE_BUCKET_POST_IMAGE
        );

        return (
            <View style={styles.imageContainer}>
                <Pressable
                    onLongPress={drag}
                    disabled={isActive}
                    style={[
                        styles.imageWrapper,
                        isActive && styles.imageWrapperActive,
                    ]}
                >
                    <Image
                        source={{
                            uri: imageUri,
                        }}
                        style={styles.image}
                    />
                    {isFirstImage && (
                        <View style={styles.representativeOverlay}>
                            <Text style={styles.representativeText}>대표</Text>
                        </View>
                    )}
                </Pressable>

                <Pressable
                    style={styles.removeButton}
                    onPress={() => removeImage(item)}
                >
                    <MaterialIcons
                        name="close"
                        size={16}
                        color={Colors.white}
                    />
                </Pressable>
            </View>
        );
    };

    const ListHeaderComponent = () => {
        if (images.length >= maxImages) {
            return null;
        }
        return (
            <Pressable style={styles.addButton} onPress={pickImage}>
                <MaterialIcons name="add" size={32} color={Colors.extra[400]} />
            </Pressable>
        );
    };

    return (
        <View style={styles.container}>
            <DraggableFlatList
                data={images}
                onDragEnd={handleDragEnd}
                keyExtractor={(item) => item}
                renderItem={renderItem}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.imageScrollContent}
                style={styles.imageScroll}
                ListHeaderComponent={ListHeaderComponent}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
    },
    imageScroll: {
        width: "100%",
        height: 116,
    },
    imageScrollContent: {
        gap: 10,
        paddingRight: 12,
        paddingTop: 8,
        paddingBottom: 8,
        alignItems: "center",
    },
    imageContainer: {
        width: 100,
        height: 100,
        position: "relative",
        // marginRight: 8,
    },
    imageWrapper: {
        width: 100,
        height: 100,
        borderRadius: 8,
        overflow: "hidden",
    },
    imageWrapperActive: {
        opacity: 0.6,
    },
    image: {
        width: "100%",
        height: "100%",
        resizeMode: "cover",
    },
    removeButton: {
        position: "absolute",
        top: -8,
        right: -8,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.error,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    addButton: {
        width: 100,
        height: 100,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.extra[300],
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.extra[100],
    },
    representativeOverlay: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 32,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1,
    },
    representativeText: {
        ...Typography.bodyMedium,
        color: Colors.white,
        fontWeight: "600",
    },
});
