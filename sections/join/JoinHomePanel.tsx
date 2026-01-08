import { Colors, Typography } from "@/constants/designTokens";
import { MemberItem } from "@/feature/member/components";
import { RoomMember } from "@/service/room/roomService";
import {
    resolveSupabaseImageUrl,
    STORAGE_BUCKET_POST_IMAGE,
} from "@/util/storage";
import { useState } from "react";
import {
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import JoinInfoSection from "./JoinInfoSection";

const SCREEN_WIDTH = Dimensions.get("window").width;

export interface JoinHomePanelProps {
    room: any;
    categoryName: string;
    location: string;
    recruitmentStatus: string;
    isRecruiting: boolean;
    members: RoomMember[];
}

export default function JoinHomePanel({
    room,
    categoryName,
    location,
    recruitmentStatus,
    isRecruiting,
    members,
}: JoinHomePanelProps) {
    // 이미지 URL 배열
    const images = room.file_url || [];
    const hasImages = images.length > 0;
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const handleImageScroll = (event: any) => {
        const contentOffsetX = event.nativeEvent.contentOffset.x;
        const currentIndex = Math.round(
            contentOffsetX / event.nativeEvent.layoutMeasurement.width
        );
        setCurrentImageIndex(currentIndex);
    };

    return (
        <>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* 이미지 슬라이드 */}
                {hasImages && (
                    <View style={styles.imageCarouselContainer}>
                        <FlatList
                            data={images}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onScroll={handleImageScroll}
                            scrollEventThrottle={16}
                            keyExtractor={(item, index) => `${item}-${index}`}
                            renderItem={({ item }) => (
                                <View style={styles.imageItem}>
                                    <Image
                                        source={{
                                            uri: resolveSupabaseImageUrl(
                                                item,
                                                STORAGE_BUCKET_POST_IMAGE
                                            ),
                                        }}
                                        style={styles.carouselImage}
                                        resizeMode="cover"
                                    />
                                </View>
                            )}
                        />
                        {images.length > 1 && (
                            <View style={styles.imageIndicator}>
                                <Text style={styles.imageIndicatorText}>
                                    {currentImageIndex + 1}/{images.length}
                                </Text>
                            </View>
                        )}
                    </View>
                )}

                {/* 쪼인 정보 섹션 */}
                <JoinInfoSection
                    room={room}
                    categoryName={categoryName}
                    location={location}
                    recruitmentStatus={recruitmentStatus}
                    isRecruiting={isRecruiting}
                />

                {/* 구분선 */}
                <View style={styles.divider} />

                {/* 멤버 섹션 */}
                <View style={styles.memberSection}>
                    <Text style={styles.memberSectionTitle}>
                        쪼인 멤버 ({members.length}명)
                    </Text>
                    <FlatList
                        data={members}
                        keyExtractor={(item) =>
                            String(item.room_id + item.member_id)
                        }
                        renderItem={({ item }) => <MemberItem member={item} />}
                        scrollEnabled={false}
                        contentContainerStyle={styles.memberList}
                    />
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        // flex: 1,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    imageCarouselContainer: {
        height: 215,
        position: "relative",
    },
    imageItem: {
        width: SCREEN_WIDTH,
        height: 215,
    },

    carouselImage: {
        width: "100%",
        height: "100%",
    },
    imageIndicator: {
        position: "absolute",
        bottom: 20,
        right: 20,
        backgroundColor: Colors.extra[700],
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 100,
    },
    imageIndicatorText: {
        ...Typography.bodyMedium,
        color: Colors.extra[200],
    },
    divider: {
        height: 4,
        backgroundColor: Colors.extra[100],
    },
    memberSection: {
        paddingTop: 24,
        paddingBottom: 40,
        paddingHorizontal: 20,
        gap: 20,
    },
    memberSectionTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[600],
    },
    memberList: {
        gap: 20,
    },
});
