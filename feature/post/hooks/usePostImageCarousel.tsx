/**
 * 게시글 이미지 캐러셀 관련 로직 훅
 */

import { useState } from "react";
import { Dimensions } from "react-native";

const SCREEN_WIDTH = Dimensions.get("window").width;

interface UsePostImageCarouselParams {
    images: string[];
}

export function usePostImageCarousel({ images }: UsePostImageCarouselParams) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const hasImages = images.length > 0;

    const handleImageScroll = (event: any) => {
        const contentOffsetX = event.nativeEvent.contentOffset.x;
        const currentIndex = Math.round(
            contentOffsetX / event.nativeEvent.layoutMeasurement.width
        );
        setCurrentImageIndex(currentIndex);
    };

    return {
        currentImageIndex,
        hasImages,
        handleImageScroll,
        screenWidth: SCREEN_WIDTH,
    };
}
