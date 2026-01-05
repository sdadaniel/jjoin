import { Avatar, ConfirmModal } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import {
    resolveSupabaseImageUrl,
    STORAGE_BUCKET_POST_IMAGE,
} from "@/util/storage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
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

const SCREEN_WIDTH = Dimensions.get("window").width;

export interface JoinHomePanelProps {
    room: any;
    categoryName: string;
    location: string;
    recruitmentStatus: string;
    isRecruiting: boolean;
    members: any[];
    showDeleteModal: boolean;
    onCloseDeleteModal: () => void;
    onConfirmDelete: () => void;
}

export default function JoinHomePanel({
    room,
    categoryName,
    location,
    recruitmentStatus,
    isRecruiting,
    members,
    showDeleteModal,
    onCloseDeleteModal,
    onConfirmDelete,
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
                <View style={styles.infoSection}>
                    {/* 카테고리 */}
                    {categoryName && (
                        <Text style={styles.category}>{categoryName}</Text>
                    )}

                    {/* 제목 */}
                    <Text style={styles.title}>{room.name}</Text>

                    {/* 위치 및 모집 정보 */}
                    <View style={styles.metaInfo}>
                        <View style={styles.metaItem}>
                            <MaterialIcons
                                name="location-on"
                                size={12}
                                color={Colors.extra[400]}
                            />
                            <Text style={styles.metaText}>{location}</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <MaterialIcons
                                name="people"
                                size={12}
                                color={Colors.extra[400]}
                            />
                            <Text style={styles.metaText}>
                                {recruitmentStatus}{" "}
                                {isRecruiting ? "모집중" : ""}
                            </Text>
                        </View>
                    </View>

                    {/* 설명 */}
                    {room.description && (
                        <Text style={styles.description}>
                            {room.description}
                        </Text>
                    )}
                </View>

                {/* 구분선 */}
                <View style={styles.divider} />

                {/* 멤버 섹션 */}
                <View style={styles.memberSection}>
                    <Text style={styles.memberSectionTitle}>
                        쪼인 멤버 ({members.length}명)
                    </Text>
                    <View style={styles.memberList}>
                        {members.map((member: any) => {
                            const memberData = member.member || {};
                            const isAdmin = member.type === "ADMIN";
                            return (
                                <View key={member.id} style={styles.memberItem}>
                                    <Avatar
                                        imageUri={memberData.file_url}
                                        size="medium"
                                    />
                                    <View style={styles.memberInfo}>
                                        <View style={styles.memberHeader}>
                                            <Text style={styles.memberName}>
                                                {memberData.nickname ||
                                                    "이름 없음"}
                                            </Text>
                                            {isAdmin && (
                                                <View
                                                    style={styles.operatorBadge}
                                                >
                                                    <Text
                                                        style={
                                                            styles.operatorText
                                                        }
                                                    >
                                                        운영자
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                        {memberData.introduction && (
                                            <Text
                                                style={
                                                    styles.memberIntroduction
                                                }
                                                numberOfLines={2}
                                            >
                                                {memberData.introduction}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>
            </ScrollView>

            {/* 삭제 확인 모달 */}
            <ConfirmModal
                visible={showDeleteModal}
                onClose={onCloseDeleteModal}
                onConfirm={onConfirmDelete}
                content={
                    <>
                        <Text style={[Typography.subtitleLarge]}>
                            모든 게시판 글이 삭제되요.{"\n"}가입한 멤버들과 다시
                            모일 수 없어요.
                        </Text>
                    </>
                }
                confirmText="쪼인 삭제"
                cancelText="유지하기"
                confirmVariant="line"
                cancelVariant="fill"
            />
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
    infoSection: {
        paddingTop: 24,
        paddingBottom: 24,
        paddingHorizontal: 20,
        gap: 9,
    },
    category: {
        ...Typography.caption,
        color: Colors.primary[200],
    },
    title: {
        ...Typography.h2,
        color: Colors.extra[700],
    },
    metaInfo: {
        flexDirection: "row",
        gap: 12,
        alignItems: "center",
    },
    metaItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    metaText: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    description: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        lineHeight: 22,
        paddingTop: 15,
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
    memberItem: {
        flexDirection: "row",
        gap: 16,
        alignItems: "flex-start",
    },
    memberInfo: {
        flex: 1,
        gap: 4,
    },
    memberHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    memberName: {
        ...Typography.subtitleMedium,
        color: Colors.extra[600],
    },
    operatorBadge: {
        backgroundColor: Colors.extra[100],
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    operatorText: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    memberIntroduction: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
        lineHeight: 22,
    },
});
