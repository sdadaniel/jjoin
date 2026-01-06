/**
 * 게시글 이미지 캐러셀 컴포넌트
 */

import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { resolveSupabaseImageUrl, STORAGE_BUCKET_POST_IMAGE } from "@/util/storage";
import { FlatList, Image, StyleSheet, Text, View } from "react-native";

interface PostImageCarouselProps {
    images: string[];
    currentIndex: number;
    screenWidth: number;
    onScroll: (event: any) => void;
}

export function PostImageCarousel({
    images,
    currentIndex,
    screenWidth,
    onScroll,
}: PostImageCarouselProps) {
    if (images.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={images}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={onScroll}
                scrollEventThrottle={16}
                keyExtractor={(item, index) => `${item}-${index}`}
                renderItem={({ item }) => (
                    <View style={[styles.imageItem, { width: screenWidth }]}>
                        <Image
                            source={{
                                uri: resolveSupabaseImageUrl(
                                    item,
                                    STORAGE_BUCKET_POST_IMAGE
                                ),
                            }}
                            style={styles.image}
                            resizeMode="cover"
                        />
                    </View>
                )}
            />
            {images.length > 1 && (
                <View style={styles.indicator}>
                    <Text style={styles.indicatorText}>
                        {currentIndex + 1}/{images.length}
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 215,
        position: "relative",
    },
    imageItem: {
        height: 215,
    },
    image: {
        width: "100%",
        height: "100%",
        objectFit: "cover",
    },
    indicator: {
        position: "absolute",
        bottom: Spacing.xl,
        right: Spacing.xl,
        backgroundColor: Colors.extra[700],
        paddingHorizontal: Spacing.md,
        paddingVertical: 4,
        borderRadius: 100,
    },
    indicatorText: {
        ...Typography.bodyMedium,
        color: Colors.extra[200],
    },
});
